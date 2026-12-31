import { ROUTINE_ID } from "../src/modules/gym/domain/plan";
import { doneBlock, entity, expect, isDesktop, openBlock, savedRows, settings, test } from "./fixtures";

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
  await dialog.getByRole("button", { name: "Something else" }).click();
  await dialog.getByLabel("What meal").fill("Chipá con mate");
  await dialog.getByRole("button", { name: "Add to Breakfast" }).click();
  await dialog.getByRole("button", { name: /^Chipá con mate/ }).click();
  await expect(doneBlock(page, "Desayuno")).toBeVisible();

  await page.reload();
  await expect(doneBlock(page, "Desayuno")).toBeVisible();
  const again = await openBlock(page, "Desayuno");
  await expect(again.getByRole("button", { name: /^Chipá con mate/ })).toHaveAttribute("aria-pressed", "true");
  // La misma no se agrega dos veces.
  await again.getByRole("button", { name: "Something else" }).click();
  await again.getByLabel("What meal").fill("chipá con MATE");
  await expect(again.getByText("It's already on your list.")).toBeVisible();
  await expect(again.getByRole("button", { name: "Add to Breakfast" })).toBeDisabled();
});

test("un plato muestra sus gramos y se elige en la variante que quieras", async ({ page, start }) => {
  await start();
  await page.goto("/comida");
  // En la compu el desayuno ya está abierto.
  if (!isDesktop(page)) await page.getByRole("button", { name: /^Breakfast/ }).click();
  await page.getByRole("button", { name: /^3 scrambled eggs/ }).click();
  const dish = page.getByRole("region", { name: /^3 scrambled eggs/ });
  await expect(dish.getByRole("list", { name: "Ingredients" })).toContainText("150 g");
  await dish.getByRole("button", { name: /^3 fried eggs/ }).click();
  await page.getByRole("button", { name: "I'm having this" }).click();
  await expect.poll(async () => (await savedRows(page, "mealChoices")).map((m) => m.optionKey)).toEqual(["b-eggs.fried"]);
});

test("se busca una comida y se elige cuánto: por cantidad o por la proteína a la que querés llegar", async ({ page, start }) => {
  await start();
  await page.goto("/comida");
  // Las empanadas también están en el almuerzo.
  await page.getByRole("button", { name: /^Lunch/ }).click();
  await page.getByRole("searchbox", { name: "Search for a meal" }).fill("ham and cheese emp");
  await page.getByRole("button", { name: /^Ham and cheese empanadas, / }).click();
  const amount = page.getByLabel("How much you eat");
  await expect(amount).toHaveValue("3");
  await page.getByRole("button", { name: "More units" }).click();
  await expect(amount).toHaveValue("4");
  await expect(page.getByRole("list", { name: "Ingredients" })).toContainText("4 units");
  await page.getByLabel("Protein to reach").fill("60");
  await page.keyboard.press("Tab");
  const units = Number(await amount.inputValue());
  expect(units).toBeGreaterThan(4);
  await page.getByRole("button", { name: "I'm having this" }).click();
  await expect.poll(async () => (await savedRows(page, "mealChoices")).map((m) => [m.optionKey, m.amount])).toEqual([["d-empanadas.ham", units]]);
  await expect(page.getByRole("button", { name: /^Lunch/ })).toContainText(`Ham and cheese empanadas (${units} units)`);
});

test("quitar una comida de la lista no borra lo que ya comiste hoy", async ({ page, start }) => {
  await start({ ownMeals: [entity({ meal: "breakfast", name: "Chipá", protein: 12 })] });
  await (await openBlock(page, "Desayuno")).getByRole("button", { name: /^Chipá/ }).click();
  const dialog = await openBlock(page, "Desayuno");
  await dialog.getByRole("button", { name: "Remove Chipá from the list" }).click();
  await expect(dialog.getByText("Just today")).toBeVisible();
  await expect(doneBlock(page, "Desayuno")).toHaveCount(1);
});

test("inglés se completa marcando actividades desde Hoy", async ({ page, start }) => {
  const activity = (key: string, title: string) => entity({ key, category: "listening", title, minutes: 15, how: "", why: "", position: 0 });
  await start({ englishActivities: [activity("a", "Podcast"), activity("b", "Radio")] });
  const dialog = await openBlock(page, "Practicar inglés");
  await dialog.getByLabel("Mark Podcast").click();
  await expect(dialog.getByText("15/30 min")).toBeVisible();
  await dialog.getByLabel("Mark Radio").click();
  await expect(dialog.getByText("Done", { exact: true })).toBeVisible();
  await dialog.getByLabel("Close").click();
  await expect(doneBlock(page, "Practicar inglés")).toBeVisible();
});

test("el gym se anota desde Hoy, serie por serie, y se marca solo al terminar", async ({ page, start }) => {
  await start({ routines: [routine] });
  const dialog = await openBlock(page, "Entrenar");
  await dialog.getByLabel("Kilos, set 1").fill("40");
  await dialog.getByRole("button", { name: "Finish set 1" }).click();
  await expect(dialog.getByText(/^Rest /)).toBeVisible();
  // La serie siguiente arranca con el peso de la anterior.
  await expect(dialog.getByLabel("Kilos, set 2")).toHaveValue("40");
  await dialog.getByRole("button", { name: "Finish set 2" }).click();
  await expect(dialog.getByRole("region", { name: "Workout done" })).toBeVisible();
  await dialog.getByLabel("Close").click();
  await expect(doneBlock(page, "Entrenar")).toBeVisible();
});

test("en Gym se cambia el peso con los botones y se puede corregir una serie ya hecha", async ({ page, start }) => {
  await start({ routines: [routine] });
  await page.goto("/gym");
  await page.getByLabel("Kilos, set 1").fill("40");
  await page.getByRole("button", { name: /^More k/ }).click();
  await expect(page.getByLabel("Kilos, set 1")).toHaveValue("42.5");
  await page.getByRole("button", { name: "Finish set 1" }).click();
  await page.getByRole("button", { name: "Set 1, done" }).click();
  await expect(page.getByLabel("Kilos, set 1")).toHaveValue("42.5");
  await page.getByRole("button", { name: "Undo set 1" }).click();
  await expect(page.getByRole("button", { name: "Finish set 1" })).toBeVisible();
});

test("una rutina guardada en español se muestra en inglés, sin cambiar los nombres propios", async ({ page, start }) => {
  const [day] = routine.days;
  const exercises = [
    { ...day!.exercises[0]!, name: "Press banca con barra" },
    { ...day!.exercises[0]!, key: "propio", name: "Remo de Facu" },
  ];
  await start({ routines: [{ ...routine, days: [{ ...day!, focus: "Pecho y tríceps", exercises }] }] });
  await page.goto("/gym");
  await expect(page.getByRole("region", { name: "Barbell bench press" })).toBeVisible();
  await expect(page.getByText("Chest & triceps").first()).toBeVisible();
  await expect(page.getByText("Remo de Facu")).toBeVisible();
});

test("correr pide los km, se pueden cambiar y desmarcar", async ({ page, start }) => {
  await start();
  await page.getByLabel("Mark Correr").click();
  const run = page.getByRole("dialog", { name: "How many km did you run?" });
  await expect(run.getByLabel("Kilometers")).toHaveValue("2");
  await run.getByLabel("Kilometers").fill("3,5");
  await run.getByRole("button", { name: "Done" }).click();
  await expect(doneBlock(page, "Correr")).toBeVisible();

  const detail = await openBlock(page, "Correr");
  await expect(detail.getByText("3.5 km")).toBeVisible();
  await detail.getByRole("button", { name: "Change the km" }).click();
  await expect(run.getByLabel("Kilometers")).toHaveValue("3.5");
  await run.getByLabel("Close").click();
  await doneBlock(page, "Correr").click();
  await expect(page.getByLabel("Mark Correr")).toBeVisible();
});

test("un bloque común se marca y se deshace", async ({ page, start }) => {
  await start();
  await page.getByLabel("Mark Leer").click();
  await expect(doneBlock(page, "Leer")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByLabel("Mark Leer")).toBeVisible();
});

test("reemplazar un bloque solo por hoy, y al quitarlo vuelve el original", async ({ page, start }) => {
  await start();
  const row = (title: string) => page.getByRole("main").getByRole("button", { name: new RegExp(`^${title}`) });
  await page.getByLabel("Options for Leer").click();
  await page.getByRole("button", { name: /^Replace it just today/ }).click();
  const form = page.getByRole("dialog", { name: "Replace just today" });
  await expect(form.getByLabel("From")).toHaveValue("22:00");
  await form.getByLabel("What is it").fill("Cine");
  await form.getByRole("button", { name: "Replace just today" }).click();
  await expect(row("Cine")).toBeVisible();
  await expect(row("Leer")).toHaveCount(0);

  await page.getByLabel("Options for Cine").click();
  await page.getByRole("button", { name: /^Remove from today/ }).click();
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await expect(row("Leer")).toBeVisible();
  await expect(row("Cine")).toHaveCount(0);
});

test("agregar algo solo a hoy, sumándolo o en lugar de un bloque", async ({ page, start }) => {
  await start();
  await page.getByRole("button", { name: "Add something to today" }).click();
  const form = page.getByRole("dialog", { name: "Add something to today" });
  await expect(form.getByRole("button", { name: "Add to today" })).toBeDisabled();
  await form.getByLabel("What is it").fill("Cine");
  await form.getByRole("switch", { name: "Instead of something else" }).click();
  // Falta elegir en lugar de qué.
  await expect(form.getByRole("button", { name: "Replace just today" })).toBeDisabled();
  await form.getByRole("button", { name: /^Leer/ }).click();
  await expect(form.getByRole("group", { name: "Instead of what" }).getByRole("button")).toHaveCount(1);
  await expect(form.getByLabel("From")).toHaveValue("22:00");
  await form.getByRole("button", { name: "Replace just today" }).click();
  await expect(page.getByLabel("Mark Cine")).toBeVisible();
  await expect(page.getByLabel("Mark Leer")).toHaveCount(0);
});

test("lo que hoy no se hace deja de contar en el avance", async ({ page, start }) => {
  await start();
  const total = (n: number) =>
    page
      .getByText(new RegExp(`(^0/${n}$|of ${n} done)`))
      .locator("visible=true")
      .first();
  await expect(total(6)).toBeVisible();
  await page.getByLabel("Options for Leer").click();
  await page.getByRole("button", { name: /^Not today/ }).click();
  await expect(total(5)).toBeVisible();
});

test("sin conexión se guarda igual, y sigue ahí al volver a abrir la app", async ({ page, context, start }) => {
  await start();
  await context.setOffline(true);
  await page.getByLabel("Mark Leer").click();
  await expect(doneBlock(page, "Leer")).toBeVisible();
  const dialog = await openBlock(page, "Desayuno");
  await dialog.getByRole("button", { name: "Something else" }).click();
  await dialog.getByLabel("What meal").fill("Chipá");
  await dialog.getByRole("button", { name: "Add to Breakfast" }).click();
  await dialog.getByRole("button", { name: /^Chipá/ }).click();
  await expect(doneBlock(page, "Desayuno")).toBeVisible();

  // Se corta la página antes de recuperar la conexión: nada puede quedar "en espera".
  await page.goto("about:blank");
  await context.setOffline(false);
  await page.goto("/hoy");
  await expect(doneBlock(page, "Leer")).toBeVisible();
  await expect(doneBlock(page, "Desayuno")).toBeVisible();
});

test("las próximas fechas se ven en Hoy, de la más cercana a la más lejana", async ({ page, start }) => {
  await start({
    settings: [
      settings({
        milestones: [
          { date: "2027-02-15", label: "Final de Métodos" },
          { date: "2026-12-14", label: "Ya pasó" },
          { date: "2026-12-23", label: "Entrega", time: "9:30" },
        ],
      }),
    ],
  });
  const dates = page.getByRole("region", { name: "Upcoming dates" });
  await expect(dates.getByText("in 2 days")).toBeVisible();
  // Cerrado es un renglón con la importante más cercana; al tocarlo se ven todas, por categoría.
  await expect(dates.getByText("Final de Métodos")).toHaveCount(0);
  await dates.getByRole("button", { name: /^Entrega/ }).click();
  await expect(dates.getByText("Final de Métodos")).toBeVisible();
  await expect(dates.getByText("Ya pasó")).toHaveCount(0);
  await dates.getByRole("button", { name: "Exams" }).click();
  await expect(dates.getByText("Final de Métodos")).toBeVisible();
  await expect(dates.getByText("Entrega")).toHaveCount(0);
  await dates.getByRole("link", { name: "Edit dates" }).click();
  await expect(page.getByRole("list", { name: "Upcoming dates" }).getByRole("button", { name: /Entrega/ })).toBeVisible();
});

test("en la lista el gym va solo con su nombre, y al abrirlo dice qué se entrena", async ({ page, start }) => {
  await start({ routines: [] });
  await page.goto("/gym");
  await page.getByRole("button", { name: "Use an example" }).click();
  await expect(page.getByRole("button", { name: "Edit exercises" })).toBeVisible();
  await page.goto("/hoy");
  await expect(page.getByText("Entrenar", { exact: true })).toBeVisible();
  await expect(page.getByText(/Entrenar:/)).toHaveCount(0);
  await page.getByText("Entrenar", { exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Entrenar: Chest, shoulders & triceps" })).toBeVisible();
});
