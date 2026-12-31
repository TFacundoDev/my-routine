import { entity, expect, savedRows, settings, test } from "./fixtures";

test("Ajustes es un mosaico: cada sección se abre y se vuelve", async ({ page, start, isMobile }) => {
  await start();
  await page.goto("/ajustes");
  await page.getByRole("button", { name: "Goals" }).click();
  const protein = page.getByRole("region", { name: "Protein" });
  const before = Number(await protein.getByRole("textbox").inputValue());
  await protein.getByRole("button", { name: "More g a day" }).click();
  await expect(protein.getByRole("textbox")).toHaveValue(String(before + 5));
  if (isMobile) await expect(page.getByRole("button", { name: "Dates" })).toHaveCount(0);
  await page.goBack();
  await expect(page.getByRole("button", { name: "Dates" })).toBeVisible();
});

test("un bloque se edita en una sola ventana: nombre, horario y qué abre", async ({ page, start }) => {
  await start();
  await page.goto("/ajustes#schedule");
  await page.getByRole("button", { name: "Add a block" }).click();
  const sheet = page.getByRole("dialog", { name: "New block" });
  await sheet.getByLabel("Name").fill("Merienda");
  // Por el nombre ya sugiere que es una comida.
  await sheet.getByLabel("Starts").fill("17:00");
  await expect(sheet.getByRole("button", { name: "Meal" })).toHaveAttribute("aria-pressed", "true");
  await sheet.getByRole("button", { name: "Add" }).click();
  await page.getByRole("button", { name: "Merienda", exact: true }).click();
  const edit = page.getByRole("dialog", { name: "Edit block" });
  await expect(edit.getByRole("button", { name: "Snack" })).toHaveAttribute("aria-pressed", "true");
  await edit.getByRole("button", { name: "Remove Merienda" }).click();
  await expect(page.getByRole("button", { name: "Merienda", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("button", { name: "Merienda", exact: true })).toBeVisible();
});

test("una fecha se agrega, se edita y se borra", async ({ page, start }) => {
  await start({ settings: [settings({ milestones: [{ date: "2026-12-14", label: "Ya pasó" }] })] });
  await page.goto("/ajustes#calendar");
  await page.getByRole("button", { name: "Add a date" }).click();
  await page.getByLabel("What is it").fill("Final");
  // La categoría se sugiere por el nombre, y se puede cambiar.
  await expect(page.getByRole("button", { name: "Exam", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Birthday" }).click();
  await expect(page.getByRole("button", { name: "Exam", exact: true })).toHaveAttribute("aria-pressed", "false");
  await page.getByLabel("Day").fill("2026-12-28");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  const upcoming = page.getByRole("list", { name: "Upcoming dates" });
  await expect(upcoming.getByRole("button", { name: /Final.*in 7 days/ })).toBeVisible();
  await expect(page.getByText("Ya pasó")).toHaveCount(0);
  await page.getByRole("button", { name: "1 past date" }).click();
  await expect(page.getByText("Ya pasó")).toBeVisible();
  await upcoming.getByRole("button", { name: /Final/ }).click();
  await page.getByRole("button", { name: "Delete date" }).click();
  await expect(upcoming).toHaveCount(0);
});

test("la rutina de gym se edita ejercicio por ejercicio", async ({ page, start }) => {
  await start({ routines: [] });
  await page.goto("/gym");
  await page.getByRole("button", { name: "Build my routine" }).click();
  await page.getByRole("button", { name: "Train on Monday" }).click();
  await page.getByRole("button", { name: "Add exercise" }).click();
  await page.getByLabel("Exercise name").fill("Press de Facu");
  await page.getByRole("button", { name: "More sets" }).click();
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("button", { name: /Press de Facu.*4 sets of 8–12 reps/ })).toBeVisible();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page.getByRole("region", { name: "Press de Facu" })).toBeVisible();
});

test("lo completado sin pasar por Hoy se ve enseguida en Progreso", async ({ page, start }) => {
  await start({ mealChoices: [] });
  await page.goto("/comida");
  await page.goto("/progreso");
  const week = page.getByRole("region", { name: "Your week" });
  await expect(week.getByText("0 blocks done", { exact: true })).toBeVisible();
  // Elegir una comida desde Food, sin volver a abrir Hoy.
  await page.evaluate(
    async (choice) => {
      const db = await new Promise<IDBDatabase>((resolve) => {
        const request = indexedDB.open("my-routine");
        request.onsuccess = () => resolve(request.result);
      });
      await new Promise<void>((resolve) => {
        const tx = db.transaction("mealChoices", "readwrite");
        tx.objectStore("mealChoices").put(choice);
        tx.oncomplete = () => resolve();
      });
      db.close();
    },
    entity({ date: "2026-12-21", meal: "breakfast", optionKey: "b-eggs", customName: null, customProtein: null }),
  );
  await page.reload();
  await expect(week.getByText("1 block done")).toBeVisible();
  await week.getByRole("button", { name: /^Today: 1 of/ }).click();
  await expect(page.getByRole("dialog", { name: "Today" }).getByRole("heading", { name: "Food" })).toBeVisible();
});

test("entrenando se ven otras opciones, y un ejercicio se reemplaza desde la edición", async ({ page, start }) => {
  await start({ routines: [] });
  await page.goto("/gym");
  await page.getByRole("button", { name: "Use an example" }).click();
  const hero = page.getByRole("region", { name: "Barbell bench press" });
  await hero.getByRole("button", { name: "See other options" }).click();
  const options = page.getByRole("dialog", { name: "Other options" });
  await expect(options.getByRole("listitem")).toHaveText(["Dumbbell bench press", "Machine chest press", "Push-ups"]);
  await expect(options.getByRole("button", { name: "Push-ups" })).toHaveCount(0);
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "Edit exercises" }).click();
  await page.getByRole("button", { name: /Barbell bench press.*3 sets/ }).click();
  await page.getByRole("button", { name: "Push-ups" }).click();
  await expect(page.getByLabel("Exercise name")).toHaveValue("Push-ups");
  await page.getByRole("button", { name: "Save" }).click();
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await expect(page.getByRole("region", { name: "Push-ups" })).toBeVisible();

  // El de la rutina se recuerda, para poder volver.
  await page.getByRole("button", { name: "Edit exercises" }).click();
  await page.getByRole("button", { name: /Push-ups.*3 sets/ }).click();
  await page.getByRole("button", { name: /The one in your routine/ }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("region", { name: "Barbell bench press" })).toBeVisible();
});

test("todo lo de un día de gym pasa a otro, y se puede deshacer", async ({ page, start }) => {
  await start();
  await page.goto("/gym");
  await page.getByRole("button", { name: "Use an example" }).click();
  const days = async () => ((await savedRows(page, "routines"))[0]?.days as Array<{ weekday: number; focus: string }>).map((d) => `${d.weekday} ${d.focus.split(":")[0]}`);
  await page.getByRole("button", { name: "Move to another day" }).click();
  await page
    .getByRole("dialog", { name: "Move Monday to…" })
    .getByRole("button", { name: /^Tuesday/ })
    .click();
  await expect.poll(days).toEqual(["1 Push", "2 Legs & core", "4 Pull"]);
  // Si el otro día tiene algo, cambian de lugar.
  await page.getByRole("button", { name: "Move to another day" }).click();
  await page
    .getByRole("dialog", { name: "Move Tuesday to…" })
    .getByRole("button", { name: /^Friday/ })
    .click();
  await expect.poll(days).toEqual(["1 Pull", "2 Legs & core", "4 Push"]);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect.poll(days).toEqual(["1 Push", "2 Legs & core", "4 Pull"]);
});

test("en un horario por día, todo lo de un día pasa a otro", async ({ page, start }) => {
  await start();
  await page.goto("/ajustes#schedule");
  await page.getByRole("button", { name: "One per day" }).click();
  await page.getByRole("button", { name: "Move to another day" }).click();
  await page.getByRole("dialog", { name: "Move Mon to…" }).getByRole("button", { name: /^Sat/ }).click();
  const week = async () => ((await savedRows(page, "settings"))[0]?.stages as Array<{ week: unknown[][] }>)[0]?.week.map((d) => d.length);
  await expect.poll(week).toEqual([0, 6, 6, 6, 6, 6]);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect.poll(week).toEqual([6, 6, 6, 6, 6, 0]);
});
