import { entity, expect, test } from "./fixtures";

const SECTIONS = ["/hoy", "/gym", "/comida", "/idiomas", "/aprendizaje/temas", "/aprendizaje/proyectos", "/progreso", "/ajustes"];

test("las direcciones viejas llevan a las secciones nuevas", async ({ page }) => {
  for (const [from, to] of [
    ["/aprender", "/aprendizaje/temas"],
    ["/aprender/ingles", "/idiomas"],
    ["/aprender/programacion", "/aprendizaje/temas"],
  ] as const) {
    await page.goto(from);
    await expect(page).toHaveURL(to);
  }
});

test("Progreso y Ajustes se abren desde Hoy y se puede volver", async ({ page, start }) => {
  await start();
  for (const name of ["Progress", "Settings"]) {
    // Un solo acceso: ya no están en el menú.
    await page.getByRole("link", { name, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
    await page.getByRole("main").getByRole("link", { name: "Today", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Today" })).toBeVisible();
  }
});

test("ninguna sección se sale del ancho de la pantalla", async ({ page, start }) => {
  await start();
  for (const path of SECTIONS) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 }).locator("visible=true").first()).toBeVisible();
    // Nada más ancho que la pantalla, ni textos que se salgan de su botón.
    const overflow = await page.evaluate(() => ({
      page: document.documentElement.scrollWidth - window.innerWidth,
      buttons: [...document.querySelectorAll<HTMLElement>("button, nav a")].filter((el) => el.offsetParent && el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent),
    }));
    expect({ path, ...overflow }).toEqual({ path, page: 0, buttons: [] });
  }
});

test("las ventanas se manejan con el teclado: Escape cierra solo la de arriba y el foco vuelve", async ({ page, start }) => {
  await start({ words: [entity({ word: "latency", translation: "latencia", sentence: "", learned: false })] });
  await page.goto("/idiomas");
  const opener = page.getByRole("button", { name: /latency/ }).first();
  await opener.press("Enter");
  const sheet = page.getByRole("dialog");
  await expect(sheet).toBeVisible();
  await expect(sheet.locator(":focus")).toHaveCount(1);

  await sheet.getByRole("button", { name: "Delete word" }).press("Enter");
  const confirm = page.getByRole("alertdialog");
  await expect(confirm.getByRole("button", { name: "Cancel" })).toBeFocused();
  // Con Tab no se sale a lo que está atrás.
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("Tab");
    await expect(confirm.locator(":focus")).toHaveCount(1);
  }
  await page.keyboard.press("Escape");
  await expect(confirm).toHaveCount(0);
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole("button", { name: "Delete word" })).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("si algo no se puede guardar, la app lo avisa", async ({ page, start }) => {
  await start();
  await page.goto("/idiomas");
  await expect(page.getByRole("heading", { level: 1 }).locator("visible=true").first()).toBeVisible();
  // Como si el celular se hubiera quedado sin espacio.
  await page.evaluate(() => {
    const fail = () => {
      throw new DOMException("Sin espacio", "QuotaExceededError");
    };
    IDBObjectStore.prototype.put = fail;
    IDBObjectStore.prototype.add = fail;
  });
  await page.goto("/idiomas#").catch(() => undefined);
  await page.getByRole("button", { name: /Add a word|New word/ }).first().click();
  await page.getByRole("dialog").getByRole("textbox").first().fill("throughput");
  await page.keyboard.press("Enter");
  await expect(page.getByText("That couldn't be saved. Try again.")).toBeVisible();
});

test("una dirección que no existe ofrece volver, y las páginas van protegidas", async ({ page }) => {
  const response = await page.goto("/no-existe");
  expect(response?.status()).toBe(404);
  expect(response?.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  await page.getByRole("link", { name: "Go to Today" }).click();
  await expect(page).toHaveURL("/hoy");
});
