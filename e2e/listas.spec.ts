import { entity, expect, savedRows, test } from "./fixtures";

const project = entity({ name: "Juntada", position: 0, tasks: [{ id: "1", text: "Modo oscuro", done: false }] });
const topic = entity({ name: "Docker", notes: "", position: 0, categoryId: null });

test.use({ permissions: ["clipboard-read", "clipboard-write"] });

test("las ideas de un proyecto se copian y se pegan todas juntas", async ({ page, start }) => {
  await start({ projects: [project] });
  await page.goto("/aprendizaje/proyectos");
  await page
    .getByRole("button", { name: /Juntada/ })
    .first()
    .click();
  await page.getByRole("button", { name: "Paste list" }).click();
  const sheet = page.getByRole("dialog", { name: "Add several to Juntada" });
  await sheet.getByLabel("One per line").fill("- Salas privadas\n- modo oscuro\n- [x] Login\n\n3. Ranking");
  await expect(sheet.getByText("1 is already there, so it won't be added.")).toBeVisible();
  await sheet.getByRole("button", { name: "Add 3" }).click();
  await expect(page.getByText("3 ideas added")).toBeVisible();

  await page.getByRole("button", { name: "Copy list" }).click();
  await expect(page.getByText("List copied")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("- Modo oscuro\n- Salas privadas\n- Ranking\n- [x] Login");
});

test("pegar varios renglones donde se agrega un concepto los separa, y se puede deshacer", async ({ page, start }) => {
  await start({ topics: [topic] });
  await page.goto("/aprendizaje/temas");
  await page.getByRole("button", { name: /Docker/ }).click();
  await page.evaluate(() => navigator.clipboard.writeText("Volúmenes\nRedes\nImágenes"));
  await page.getByLabel("New concept").press("ControlOrMeta+V");
  await page.getByRole("button", { name: "Add 3" }).click();
  await expect.poll(async () => (await savedRows(page, "topicItems")).filter((i) => !i.deletedAt).length).toBe(3);
  await expect(page.getByRole("dialog", { name: "Docker" }).getByText(/Volúmenes|Redes|Imágenes/)).toHaveText(["Volúmenes", "Redes", "Imágenes"]);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect.poll(async () => (await savedRows(page, "topicItems")).filter((i) => !i.deletedAt).length).toBe(0);
});
