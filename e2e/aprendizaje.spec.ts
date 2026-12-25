import { entity, expect, openBlock, test, type Seed } from "./fixtures";

function learning(): Seed {
  const backend = entity({ name: "Backend", position: 0 });
  const docker = entity({ name: "Docker", notes: "", position: 0, categoryId: backend.id });
  const item = (title: string, status: number, position: number) => entity({ topicId: docker.id, title, status, position });
  const redes = item("Redes", 0, 2);
  return {
    topicCategories: [backend],
    topics: [docker],
    topicItems: [item("Imágenes", 2, 0), item("Volúmenes", 1, 1), redes, item("Compose", 0, 3)],
    projects: [entity({ name: "Mi Rutina", position: 0, tasks: [] })],
    studyLogs: [entity({ date: "2026-12-18", target: "item", refId: redes.id })],
  };
}

test("las categorías arrancan plegadas y el buscador llega directo al concepto", async ({ page, start }) => {
  await start(learning());
  await page.goto("/aprendizaje/temas");
  await expect(page.getByRole("button", { name: /^Backend/ })).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("button", { name: /^Docker/ })).toHaveCount(0);
  await page.getByRole("button", { name: /^Backend/ }).click();
  await expect(page.getByRole("button", { name: /^Docker/ })).toBeVisible();

  await page.getByPlaceholder("Buscar un tema o concepto").fill("volu");
  await expect(page.getByRole("button", { name: /Concepto: Volúmenes/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Concepto: Compose/ })).toHaveCount(0);
});

test("en Hoy se distingue lo aprendido, lo que está en curso y lo ya visto", async ({ page, start }) => {
  await start(learning());
  const dialog = await openBlock(page, "Programar");
  await dialog.getByRole("button", { name: "Elegir otro concepto de mis temas" }).click();
  await dialog.getByRole("button", { name: /^Backend/ }).click();
  await dialog.getByRole("button", { name: /^Docker/ }).click();
  await expect(dialog.getByRole("button", { name: "Imágenes Aprendido" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Volúmenes En curso" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: /^Redes Visto .*18\/12/ })).toBeVisible();

  await dialog.getByRole("button", { name: "Compose" }).click();
  await dialog.getByRole("button", { name: "Ya lo aprendí" }).click();
  await expect(dialog.getByRole("button", { name: "Compose Aprendido" })).toHaveAttribute("aria-pressed", "true");
});

test("anotar una idea desde Hoy aparece en el proyecto", async ({ page, start }) => {
  await start(learning());
  await page.getByRole("button", { name: "Anotar algo", exact: true }).click();
  await page.getByRole("button", { name: /^Idea para un proyecto/ }).click();
  await page.getByLabel("Idea", { exact: true }).fill("Modo oscuro");
  await page.getByRole("button", { name: "Anotar", exact: true }).click();
  await expect(page.getByText("Idea anotada en Mi Rutina")).toBeVisible();

  await page.goto("/aprendizaje/proyectos");
  await page.getByRole("button", { name: /^Mi Rutina.*1 idea pendiente/ }).click();
  await page.getByRole("checkbox", { name: "Modo oscuro: pendiente" }).click();
  await expect(page.getByText("Todas las ideas hechas")).toBeVisible();
});
