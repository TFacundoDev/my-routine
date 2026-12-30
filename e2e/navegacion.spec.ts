import { entity, expect, overflowOf, SECTIONS, test } from "./fixtures";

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
    // Un solo acceso: ya no están en el menú, sino en los tres puntitos.
    await expect(page.getByRole("link", { name, exact: true })).toHaveCount(0);
    await page.getByRole("button", { name: "Progress and settings" }).click();
    await page.getByRole("link", { name, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
    await page.getByRole("main").getByRole("link", { name: "Today", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Today" })).toBeVisible();
  }
});

test("Aprender vuelve a la última pantalla que se abrió, también después de recargar", async ({ page, start }) => {
  await start();
  const learning = page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: "Learning" });
  await learning.click();
  await expect(page).toHaveURL("/aprendizaje/temas");
  await page.getByRole("navigation", { name: "Learning sections" }).getByRole("link", { name: "Projects" }).click();
  await expect(page).toHaveURL("/aprendizaje/proyectos");
  await page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: "Gym" }).click();
  await expect(page).toHaveURL("/gym");
  await page.reload();
  await learning.click();
  await expect(page).toHaveURL("/aprendizaje/proyectos");
});

test("los tres puntitos de Hoy se cierran con Escape o tocando afuera", async ({ page, start }) => {
  await start();
  await page.goto("/hoy");
  const more = page.getByRole("button", { name: "Progress and settings" });
  const settings = page.getByRole("link", { name: "Settings", exact: true });
  await more.click();
  await expect(settings).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(settings).toHaveCount(0);
  await expect(more).toBeFocused();
  await more.click();
  await page.getByRole("heading", { level: 1, name: "Today" }).click();
  await expect(settings).toHaveCount(0);
});

test("ninguna sección se sale del ancho de la pantalla", async ({ page, start }) => {
  await start();
  for (const path of SECTIONS) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 }).locator("visible=true").first()).toBeVisible();
    expect({ path, ...(await overflowOf(page)) }).toEqual({ path, page: 0, buttons: [] });
  }
});

test("las ventanas se manejan con el teclado: Escape cierra solo la de arriba y el foco vuelve", async ({ page, start }) => {
  await start({ words: [entity({ word: "latency", translation: "latencia", sentence: "", learned: false })] });
  await page.goto("/idiomas");
  const opener = page.getByRole("button", { name: /^latency/ });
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
