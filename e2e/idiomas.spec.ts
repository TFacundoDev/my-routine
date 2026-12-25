import { entity, expect, test } from "./fixtures";

const word = (text: string, changes: Record<string, unknown> = {}) =>
  entity({ word: text, translation: `trad ${text}`, sentence: `A sentence with ${text}.`, learned: false, ...changes });

test("elegir hasta 6 palabras y repetirlas 4 veces cada una", async ({ page, start }) => {
  await start({ words: ["deploy", "thread", "branch", "stack", "queue", "cache", "although"].map((w) => word(w)) });
  await page.goto("/idiomas");
  await page.getByRole("button", { name: "Repeat 6" }).click();
  await expect(page.getByRole("dialog").getByRole("button", { pressed: false }).and(page.locator("[aria-pressed]"))).toBeDisabled();
  await page.getByRole("button", { name: "Start with 6 words" }).click();

  const game = page.getByRole("dialog", { name: "Word game" });
  await expect(game.getByText("1/24")).toBeVisible();
  // La que ya sabés no vuelve a salir: quedan 20 más la que ya pasó.
  await game.getByRole("button", { name: "Show answer" }).click();
  await game.getByRole("button", { name: /I know it/ }).click();
  await expect(game.getByText("2/21")).toBeVisible();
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
  await expect(page.getByRole("button", { name: "throughput" })).toBeVisible();
});
