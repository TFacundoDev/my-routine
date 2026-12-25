import { entity, expect, test } from "./fixtures";

const word = (text: string, changes: Record<string, unknown> = {}) =>
  entity({ word: text, translation: `trad ${text}`, sentence: `A sentence with ${text}.`, learned: false, ...changes });

test("elegir hasta 6 palabras y repetirlas 4 veces cada una", async ({ page, start }) => {
  await start({ words: ["deploy", "thread", "branch", "stack", "queue", "cache", "although"].map((w) => word(w)) });
  await page.goto("/idiomas");
  await page.getByRole("button", { name: "Anotar o jugar" }).click();
  await page.getByRole("button", { name: /^Elegir 6 y repetirlas/ }).click();
  await expect(page.getByRole("dialog").getByRole("button", { pressed: false }).and(page.locator("[aria-pressed]"))).toBeDisabled();
  await page.getByRole("button", { name: "Empezar con 6 palabras" }).click();

  const game = page.getByRole("dialog", { name: "Juego de palabras" });
  await expect(game.getByText("1/24")).toBeVisible();
  // La que ya sabés no vuelve a salir: quedan 20 más la que ya pasó.
  await game.getByRole("button", { name: "Ver respuesta" }).click();
  await game.getByRole("button", { name: /Ya la sé/ }).click();
  await expect(game.getByText("2/21")).toBeVisible();
});

test("completar varias palabras pegando la respuesta de Claude", async ({ page, start }) => {
  await start({ words: [word("whereas", { translation: "", sentence: "" }), word("nevertheless", { translation: "", sentence: "" })] });
  await page.goto("/idiomas");
  const tab = page.getByRole("tab", { name: /^Mis palabras/ });
  if (await page.getByRole("tablist", { name: "Secciones de inglés" }).isVisible()) await tab.click();
  await page.getByRole("button", { name: "Completar varias con Claude" }).click();
  await page.getByRole("button", { name: "Copiar pedido (2)" }).click();
  await page.getByLabel("Respuesta de Claude").fill("whereas | mientras que | I use Node whereas he uses .NET.\nnevertheless | sin embargo | Nevertheless, we shipped.");
  await page.getByRole("button", { name: "Guardar (2)" }).click();
  await expect(page.getByText("2 palabras completadas")).toBeVisible();
  await expect(page.getByText("Practicando 2")).toBeVisible();
});
