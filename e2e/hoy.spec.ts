import { ROUTINE_ID } from "../src/modules/gym/domain/plan";
import { doneBlock, entity, expect, openBlock, test } from "./fixtures";

const routine = {
  ...entity({}),
  id: ROUTINE_ID,
  days: [
    {
      weekday: 0,
      label: "Lun",
      name: "Lunes",
      focus: "Pecho",
      exercises: [{ key: "press", name: "Press banca", sets: 2, min: 8, max: 10, measure: "reps", increment: 2.5, alternatives: [] }],
    },
  ],
};

test("agregar una comida propia y elegirla marca el bloque, y queda guardada", async ({ page, start }) => {
  await start();
  const dialog = await openBlock(page, "Desayuno");
  await dialog.getByRole("button", { name: "Agregar comida" }).click();
  await dialog.getByLabel("Qué comida").fill("Chipá con mate");
  await dialog.getByRole("button", { name: "Agregar", exact: true }).click();
  await dialog.getByRole("button", { name: /^Chipá con mate/ }).click();
  await expect(doneBlock(page, "Desayuno")).toBeVisible();

  await page.reload();
  await expect(doneBlock(page, "Desayuno")).toBeVisible();
  const again = await openBlock(page, "Desayuno");
  await expect(again.getByRole("button", { name: /^Chipá con mate/ })).toHaveAttribute("aria-pressed", "true");
  // La misma no se agrega dos veces.
  await again.getByRole("button", { name: "Agregar comida" }).click();
  await again.getByLabel("Qué comida").fill("chipá con MATE");
  await expect(again.getByText("Ya la tenés en la lista.")).toBeVisible();
  await expect(again.getByRole("button", { name: "Agregar", exact: true })).toBeDisabled();
});

test("quitar una comida de la lista no borra lo que ya comiste hoy", async ({ page, start }) => {
  await start({ ownMeals: [entity({ meal: "breakfast", name: "Chipá", protein: 12 })] });
  await (await openBlock(page, "Desayuno")).getByRole("button", { name: /^Chipá/ }).click();
  const dialog = await openBlock(page, "Desayuno");
  await dialog.getByRole("button", { name: "Quitar Chipá de la lista" }).click();
  await expect(dialog.getByText("Solo hoy")).toBeVisible();
  await expect(doneBlock(page, "Desayuno")).toHaveCount(1);
});

test("inglés se completa marcando actividades desde Hoy", async ({ page, start }) => {
  const activity = (key: string, title: string) => entity({ key, category: "listening", title, minutes: 15, how: "", why: "", position: 0 });
  await start({ englishActivities: [activity("a", "Podcast"), activity("b", "Dictado")] });
  const dialog = await openBlock(page, "Practicar inglés");
  await dialog.getByLabel("Marcar Podcast").click();
  await expect(dialog.getByText("15/30 min")).toBeVisible();
  await dialog.getByLabel("Marcar Dictado").click();
  await expect(dialog.getByText("Hecho", { exact: true })).toBeVisible();
  await dialog.getByLabel("Cerrar").click();
  await expect(doneBlock(page, "Practicar inglés")).toBeVisible();
});

test("el gym se anota desde Hoy y se marca solo al terminar", async ({ page, start }) => {
  await start({ routines: [routine] });
  const dialog = await openBlock(page, "Entrenar");
  await dialog.getByRole("button", { name: /^1\. Press banca/ }).click();
  await dialog.getByLabel("Kilos serie 1").fill("40");
  await dialog.getByLabel("Marcar serie 1 hecha").click();
  await expect(dialog.getByText("Descanso")).toBeVisible();
  await dialog.getByLabel("Marcar serie 2 hecha").click();
  await expect(dialog.getByText("1/1 ejercicios")).toBeVisible();
  await dialog.getByLabel("Cerrar").click();
  await expect(doneBlock(page, "Entrenar")).toBeVisible();
});

test("correr pide los km, se pueden cambiar y desmarcar", async ({ page, start }) => {
  await start();
  await page.getByLabel("Marcar Correr").click();
  const run = page.getByRole("dialog", { name: "¿Cuántos km corriste?" });
  await expect(run.getByLabel("Kilómetros")).toHaveValue("2");
  await run.getByLabel("Kilómetros").fill("3,5");
  await run.getByRole("button", { name: "Listo" }).click();
  await expect(doneBlock(page, "Correr")).toBeVisible();

  const detail = await openBlock(page, "Correr");
  await expect(detail.getByText("3,5 km")).toBeVisible();
  await detail.getByRole("button", { name: "Cambiar los km" }).click();
  await expect(run.getByLabel("Kilómetros")).toHaveValue("3,5");
  await run.getByLabel("Cerrar").click();
  await doneBlock(page, "Correr").click();
  await expect(page.getByLabel("Marcar Correr")).toBeVisible();
});

test("un bloque común se marca y se deshace", async ({ page, start }) => {
  await start();
  await page.getByLabel("Marcar Leer").click();
  await expect(doneBlock(page, "Leer")).toBeVisible();
  await page.getByRole("button", { name: "Deshacer" }).click();
  await expect(page.getByLabel("Marcar Leer")).toBeVisible();
});

test("reemplazar un bloque solo por hoy, y al quitarlo vuelve el original", async ({ page, start }) => {
  await start();
  const row = (title: string) => page.getByRole("main").getByRole("button", { name: new RegExp(`^${title}`) });
  await page.getByLabel(/opciones de «?Leer/i).click();
  await page.getByRole("button", { name: /^Reemplazarlo solo hoy/ }).click();
  const form = page.getByRole("dialog", { name: "Reemplazar solo hoy" });
  await expect(form.getByLabel("Desde")).toHaveValue("22:00");
  await form.getByLabel("Qué es").fill("Cine");
  await form.getByRole("button", { name: "Reemplazar solo hoy" }).click();
  await expect(row("Cine")).toBeVisible();
  await expect(row("Leer")).toHaveCount(0);

  await page.getByLabel(/opciones de «?Cine/i).click();
  await page.getByRole("button", { name: /^Quitar de hoy/ }).click();
  await page.getByRole("button", { name: "Quitar", exact: true }).click();
  await expect(row("Leer")).toBeVisible();
  await expect(row("Cine")).toHaveCount(0);
});

test("lo que hoy no se hace deja de contar en el avance", async ({ page, start }) => {
  await start();
  const total = (n: number) =>
    page
      .getByText(new RegExp(`(^0/${n}$|de ${n} hechos)`))
      .locator("visible=true")
      .first();
  await expect(total(6)).toBeVisible();
  await page.getByLabel(/opciones de «?Leer/i).click();
  await page.getByRole("button", { name: /^Hoy no lo hago/ }).click();
  await expect(total(5)).toBeVisible();
});

test("sin conexión se guarda igual, y sigue ahí al volver a abrir la app", async ({ page, context, start }) => {
  await start();
  await context.setOffline(true);
  await page.getByLabel("Marcar Leer").click();
  await expect(doneBlock(page, "Leer")).toBeVisible();
  const dialog = await openBlock(page, "Desayuno");
  await dialog.getByRole("button", { name: "Agregar comida" }).click();
  await dialog.getByLabel("Qué comida").fill("Chipá");
  await dialog.getByRole("button", { name: "Agregar", exact: true }).click();
  await dialog.getByRole("button", { name: /^Chipá/ }).click();
  await expect(doneBlock(page, "Desayuno")).toBeVisible();

  // Se corta la página antes de recuperar la conexión: nada puede quedar "en espera".
  await page.goto("about:blank");
  await context.setOffline(false);
  await page.goto("/hoy");
  await expect(doneBlock(page, "Leer")).toBeVisible();
  await expect(doneBlock(page, "Desayuno")).toBeVisible();
});
