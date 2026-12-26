import { es } from "../src/shared/i18n/es";
import { entity, expect, overflowOf, savedRows, SECTIONS, settings, test } from "./fixtures";
import type { Page } from "@playwright/test";

/** Textos de la app que siguen en inglés en la pantalla: los que se ven y los que leen los lectores de pantalla. */
async function leftInEnglish(page: Page): Promise<string[]> {
  const english = Object.entries(es)
    .filter(([key, value]) => key !== value && !key.includes("{"))
    .map(([key]) => key.replace(/\|\w+$/, ""));
  const spanish = new Set<string>(Object.values(es));
  return page.evaluate(
    (texts) => {
      const seen = new Set<string>();
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) seen.add(walker.currentNode.textContent?.trim() ?? "");
      for (const el of document.querySelectorAll("*")) for (const name of ["aria-label", "placeholder", "title"]) seen.add(el.getAttribute(name) ?? "");
      return texts.filter((text) => seen.has(text));
    },
    english.filter((text) => !spanish.has(text)),
  );
}

const SEED = {
  words: [
    entity({ word: "latency", translation: "latencia", sentence: "The latency is high.", learned: false }),
    entity({ word: "bottleneck", translation: "", sentence: "", learned: false }),
  ],
  englishActivities: [entity({ key: "dictation", category: "listening", title: "Dictation", minutes: 15, how: "", why: "", position: 0 })],
};

test("en Ajustes se cambia el idioma de toda la app, y queda elegido", async ({ page, start }) => {
  await start(SEED);
  await page.goto("/ajustes#appearance");
  await page.getByRole("radio", { name: "Español" }).click();
  await expect(page.getByRole("radiogroup", { name: "Idioma" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "es");

  for (const path of [...SECTIONS, "/ajustes#guide", "/ajustes#news"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 }).locator("visible=true").first()).toBeVisible();
    await page.waitForTimeout(150);
    expect({ path, english: await leftInEnglish(page) }).toEqual({ path, english: [] });
    expect({ path, ...(await overflowOf(page)) }).toEqual({ path, page: 0, buttons: [] });
  }
  // También lo que la app había guardado en inglés; lo que escribió la persona queda igual.
  await page.goto("/idiomas");
  await expect(page).toHaveTitle("Inglés · My Routine");
  await page.getByRole("button", { name: "Escuchar", exact: true }).click();
  await expect(page.getByText("Dictado")).toBeVisible();
  await expect(page.getByText("latency").first()).toBeVisible();
});

test("una cuenta que ya eligió idioma lo mantiene aunque el dispositivo esté en otro", async ({ page, start }) => {
  await start({ settings: [{ ...settings(), language: "es" }] }, "Hoy");
  await page.evaluate(() => localStorage.setItem("my-routine:lang", "en"));
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Hoy" })).toBeVisible();
});

test.describe("cuenta nueva en un dispositivo en español", () => {
  test.use({ locale: "es-AR" });

  test("la bienvenida arma el día en el idioma que se elige", async ({ page }) => {
    await page.goto("/hoy");
    await expect(page.getByRole("heading", { name: "Elegí tu idioma" })).toBeVisible();
    await page.getByRole("radio", { name: "English" }).click();

    // Se recarga ya en inglés, en el mismo paso.
    await expect(page.getByRole("heading", { name: "Choose your language" })).toBeVisible();
    await page.getByRole("button", { name: "Next" }).click();
    await expect(page.getByRole("heading", { name: "Build your day" })).toBeVisible();
    await page.getByRole("button", { name: "Gym", exact: true }).click();
    await page.getByLabel("Time for Gym").fill("07:15");
    await page.getByRole("button", { name: "Lunch", exact: true }).click();
    await page.getByRole("button", { name: "Next" }).click();

    // Solo las metas de lo elegido.
    await expect(page.getByRole("region", { name: "Protein" })).toBeVisible();
    await expect(page.getByRole("region", { name: "English" })).toHaveCount(0);
    await page.getByRole("button", { name: "Next" }).click();

    for (const name of ["Mark Gym", "Mark Breakfast", "Mark Dinner"]) await page.getByRole("button", { name }).click();
    await expect(page.getByText("Day complete")).toBeVisible();
    // El recorrido: una sección por vez con el mismo botón, o la que se toque.
    for (const name of ["Today", "Food", "Gym"]) {
      await page.getByRole("button", { name: "Next" }).click();
      await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
    }
    expect(await overflowOf(page)).toEqual({ page: 0, buttons: [] });
    await page.getByRole("button", { name: "Progress", exact: true }).click();
    await page.getByRole("button", { name: "Go to my day" }).click();

    // Es la app con su día, sin nada marcado: lo de la prueba no cuenta.
    await expect(page.getByRole("heading", { level: 1, name: "Today" })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Mark (Gym|Breakfast|Dinner)$/ })).toHaveCount(3);
    await expect(page.getByText("7:15 – 8:00")).toBeVisible();
    await expect.poll(async () => (await savedRows(page, "settings"))[0]).toMatchObject({ language: "en", onboarding: "done" });
  });

  test("se puede volver atrás y saltear", async ({ page }) => {
    await page.clock.install({ time: new Date("2026-12-21T10:35:00-03:00") });
    await page.goto("/hoy");
    await page.getByRole("button", { name: "Seguir" }).click();
    await expect(page.getByRole("heading", { name: "Armá tu día" })).toBeVisible();
    expect(await overflowOf(page)).toEqual({ page: 0, buttons: [] });
    await page.getByRole("button", { name: "Volver" }).click();
    await expect(page.getByRole("radio", { name: "Español" })).toBeChecked();
    await page.getByRole("button", { name: "Saltar" }).click();
    await expect(page.getByText("Todavía no armaste tu horario.")).toBeVisible();
  });
});
