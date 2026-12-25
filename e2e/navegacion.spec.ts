import { expect, test } from "./fixtures";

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
