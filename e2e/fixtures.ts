import { test as base, expect, type Locator, type Page } from "@playwright/test";
import { defaultSettings } from "../src/modules/settings/domain/defaults";
import type { Block } from "../src/modules/settings/domain/settings";

/** Lunes a las 10:35: hay bloques ya pasados, uno en curso y otros por venir. */
const NOW = new Date("2026-12-21T10:35:00-03:00");
const AT = NOW.toISOString();

export type Seed = Record<string, Array<Record<string, unknown>>>;

let count = 0;
/** Registro como los que guarda la app, con ids fijos y en orden. */
export function entity<T extends Record<string, unknown>>(data: T) {
  const id = `00000000-0000-4000-9000-${String(++count).padStart(12, "0")}`;
  const createdAt = new Date(NOW.getTime() - 60_000 + count).toISOString();
  return { id, createdAt, updatedAt: createdAt, deletedAt: null, ...data };
}

const BLOCKS: Block[] = [
  { id: "desayuno", time: "8:30", end: "9:00", title: "Desayuno", kind: "meal", meal: "breakfast" },
  { id: "ingles", time: "9:00", end: "10:00", title: "Practicar inglés", kind: "english" },
  { id: "estudio", time: "10:00", end: "12:00", title: "Programar", kind: "study" },
  { id: "correr", time: "17:00", end: "17:45", title: "Correr", kind: "run" },
  { id: "gym", time: "18:00", end: "19:30", title: "Entrenar", kind: "gym" },
  { id: "leer", time: "22:00", end: "22:30", title: "Leer", kind: "generic" },
];

/** La configuración que usan los tests; `calendar` agrega fechas importantes. */
export function settings(calendar: Partial<ReturnType<typeof defaultSettings>["calendar"]> = {}) {
  const base = defaultSettings(NOW);
  return { ...base, calendar: { ...base.calendar, ...calendar }, onboarding: "done", updatedAt: AT, stages: base.stages.map((stage) => ({ ...stage, blocks: BLOCKS })) };
}

/** Deja la app con un horario armado y los datos que pida el test, como si ya se viniera usando. */
async function seedApp(page: Page, seed: Seed, title: string) {
  await page.clock.install({ time: NOW });
  await page.goto("/hoy");
  // La base la crea la app al abrirse: se espera a que exista su configuración.
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.evaluate(
    async (tables) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open("my-routine");
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      const tx = db.transaction(Object.keys(tables), "readwrite");
      for (const [name, rows] of Object.entries(tables)) for (const row of rows) tx.objectStore(name).put(row);
      await new Promise((resolve, reject) => {
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    },
    { settings: [settings()], ...seed },
  );
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
}

export const test = base.extend<{ start: (seed?: Seed, title?: string) => Promise<void>; noErrors: void }>({
  start: async ({ page }, provide) => {
    await provide((seed = {}, title = "Today") => seedApp(page, seed, title));
  },
  // Ningún test pasa si la página tiró un error, aunque lo que se veía estuviera bien.
  noErrors: [
    async ({ page }, provide) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await provide();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

/** Abre un bloque de Hoy y devuelve su ventana. */
export async function openBlock(page: Page, title: string): Promise<Locator> {
  await page
    .getByRole("main")
    .getByRole("button", { name: new RegExp(`^${title}`) })
    .click();
  const dialog = page.getByRole("dialog", { name: title });
  await expect(dialog).toBeVisible();
  return dialog;
}

/** La casilla de un bloque en la lista de Hoy: "Desmarcar" quiere decir que está hecho. */
export const doneBlock = (page: Page, title: string) => page.getByLabel(`Unmark ${title}`, { exact: true });

export { expect };

/** Arrastra una fila hasta el lugar de otra, con el mouse. */
export async function dragRow(page: Page, from: Locator, to: Locator): Promise<void> {
  const [a, b] = [await from.boundingBox(), await to.boundingBox()];
  if (!a || !b) throw new Error("La fila no está a la vista");
  await page.mouse.move(a.x + 80, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + 80, b.y + b.height / 2, { steps: 12 });
  await page.mouse.up();
}

/** Lo que ya quedó guardado en una tabla. Para esperar antes de recargar: en pantalla se ve un instante antes de guardarse. */
export function savedRows(page: Page, table: string): Promise<Array<Record<string, unknown>>> {
  return page.evaluate(
    (name) =>
      new Promise<Array<Record<string, unknown>>>((resolve, reject) => {
        const opening = indexedDB.open("my-routine");
        opening.onerror = () => reject(new Error("No se pudo abrir la base"));
        opening.onsuccess = () => {
          const db = opening.result;
          const reading = db.transaction(name).objectStore(name).getAll();
          reading.onsuccess = () => {
            db.close();
            resolve(reading.result as Array<Record<string, unknown>>);
          };
        };
      }),
    table,
  );
}

export const SECTIONS = ["/hoy", "/gym", "/comida", "/idiomas", "/aprendizaje/temas", "/aprendizaje/proyectos", "/progreso", "/ajustes"];

/** Cuánto se pasa la página del ancho de la pantalla, y qué botones tienen un texto que no entra. */
export function overflowOf(page: Page) {
  return page.evaluate(() => ({
    page: document.documentElement.scrollWidth - window.innerWidth,
    buttons: [...document.querySelectorAll<HTMLElement>("button, nav a")].filter((el) => el.offsetParent && el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent),
  }));
}

/** Pantalla grande: listas a la izquierda y detalle al costado (mismo corte que useIsDesktop). */
export const isDesktop = (page: Page) => (page.viewportSize()?.width ?? 0) >= 1024;

/** Lo mismo con el dedo: mantener apretado, llevarla y soltar. */
export async function holdAndDrag(page: Page, from: Locator, to: Locator): Promise<void> {
  const box = await from.boundingBox();
  if (!box) throw new Error("La fila no está a la vista");
  const client = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", x = 0, y = 0) =>
    client.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  const [x, y] = [box.x + 60, box.y + 30];
  await touch("touchStart", x, y);
  await page.clock.runFor(300);
  await touch("touchMove", x, y + 3);
  await page.waitForTimeout(200);
  // Al levantarla el resto puede moverse: el destino se mide recién ahora.
  const target = await to.boundingBox();
  if (!target) throw new Error("El destino no está a la vista");
  const [endX, endY] = [target.x + 60, target.y + target.height / 2];
  for (let i = 1; i <= 10; i++) {
    await touch("touchMove", x + ((endX - x) * i) / 10, y + ((endY - y) * i) / 10);
    await page.waitForTimeout(20);
  }
  await touch("touchEnd");
}
