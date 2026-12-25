import { entity, expect, test } from "./fixtures";

const word = (text: string, changes: Record<string, unknown> = {}) =>
  entity({ word: text, translation: `trad ${text}`, sentence: `A sentence with ${text}.`, learned: false, ...changes });

test("elegir palabras tocándolas, completar una ahí mismo y jugar solo con esas", async ({ page, start }) => {
  await start({ words: [...["deploy", "thread", "branch"].map((w) => word(w)), word("whereas", { sentence: "" })] });
  await page.goto("/idiomas");
  await page.getByRole("button", { name: "Choose words" }).click();
  const choose = page.getByRole("dialog", { name: "Choose words" });
  // Arranca sin nada elegido, para que se entienda que hay que tocar.
  await expect(choose.getByRole("button", { name: "Choose at least one word" })).toBeDisabled();
  await choose.getByRole("button", { name: /^deploy/ }).click();
  await choose.getByRole("button", { name: /^thread/ }).click();
  await expect(choose.getByRole("button", { name: "Play with 2 words" })).toBeVisible();

  await choose.getByRole("button", { name: "whereas Add a sentence" }).click();
  const card = page.getByRole("dialog", { name: "Edit card" });
  await card.getByLabel("Your sentence").fill("I use Node whereas he uses .NET.");
  await card.getByRole("button", { name: "Save" }).click();
  await expect(choose.getByRole("button", { name: /^whereas/ })).toHaveAttribute("aria-pressed", "true");

  await choose.getByRole("button", { name: "4 times" }).click();
  await choose.getByRole("button", { name: "Play with 3 words" }).click();
  const game = page.getByRole("dialog", { name: "Word game" });
  await expect(game.getByText("1/12")).toBeVisible();
  // La que ya sabés no vuelve a salir: quedan 8 más la que ya pasó.
  await game.getByRole("button", { name: "Show answer" }).click();
  await game.getByRole("button", { name: /I know it/ }).click();
  await expect(game.getByText("2/9")).toBeVisible();
});

test("editar una palabra desde su tarjeta: significado, estado y borrar", async ({ page, start }) => {
  await start({ words: [word("deploy")] });
  await page.goto("/idiomas");
  const row = page.getByRole("region", { name: "My words" }).getByRole("button", { name: /^deploy/ });
  const card = page.getByRole("dialog", { name: "Edit card" });
  await row.click();
  await card.getByLabel("Meaning").fill("desplegar");
  await card.getByRole("button", { name: "Save" }).click();
  await expect(row).toContainText("desplegar");

  await row.click();
  await card.getByRole("button", { name: "Learned" }).click();
  await card.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("“deploy” moved to Learned")).toBeVisible();

  await page.getByRole("button", { name: "Learned 1" }).click();
  await row.click();
  await card.getByRole("button", { name: "Delete word" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await expect(row).toHaveCount(0);
});

test("completar varias palabras pegando la respuesta de Claude", async ({ page, start }) => {
  await start({ words: [word("whereas", { translation: "", sentence: "" }), word("nevertheless", { translation: "", sentence: "" })] });
  await page.goto("/idiomas");
  await page.getByRole("region", { name: "Word deck" }).getByRole("button", { name: "Complete with Claude" }).click();
  await page.getByRole("button", { name: "Copy message (2)" }).click();
  await page.getByLabel("Claude's answer").fill("whereas | mientras que | I use Node whereas he uses .NET.\nnevertheless | sin embargo | Nevertheless, we shipped.");
  await page.getByRole("button", { name: "Save (2)" }).click();
  await expect(page.getByText("2 words completed")).toBeVisible();
  await expect(page.getByText("Practicing 2")).toBeVisible();
});

test("un tipo de práctica queda en verde al marcar una de sus actividades", async ({ page, start }) => {
  await start({ englishActivities: [entity({ key: "a", category: "listening", title: "Podcast", minutes: 15, how: "", why: "", position: 0 })] });
  await page.goto("/idiomas");
  await page.getByRole("button", { name: "Listen", exact: true }).click();
  await page.getByLabel("Mark Podcast").click();
  await expect(page.getByRole("button", { name: "Listen, done today" })).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "English minutes today" })).toHaveAttribute("aria-valuenow", "15");
});

test("anotar una palabra desde el botón +", async ({ page, start }) => {
  await start();
  await page.goto("/idiomas");
  await page.getByRole("button", { name: "Add a word" }).last().click();
  await page.getByLabel("English word or phrase").fill("throughput");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("button", { name: /^throughput/ })).toBeVisible();
});
