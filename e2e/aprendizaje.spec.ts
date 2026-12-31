import { dragRow, entity, expect, holdAndDrag, isDesktop, openBlock, savedRows, test, type Seed } from "./fixtures";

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
  // En la compu la primera ya se ve al costado; en el celular arrancan cerradas.
  if (!isDesktop(page)) {
    await expect(page.getByRole("button", { name: /^Backend/ })).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByRole("button", { name: /^Docker/ })).toHaveCount(0);
  }
  await page.getByRole("button", { name: /^Backend/ }).click();
  await expect(page.getByRole("button", { name: /^Docker.*1 of 4 learned/ })).toBeVisible();

  await page.getByPlaceholder("Search").fill("volu");
  await expect(page.getByRole("button", { name: /Concept: Volúmenes/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Concept: Compose/ })).toHaveCount(0);
});

test("en Hoy se distingue lo aprendido, lo que está en curso y lo ya visto", async ({ page, start }) => {
  await start(learning());
  const dialog = await openBlock(page, "Programar");
  await dialog.getByRole("button", { name: "Topics" }).click();
  await dialog
    .getByRole("button", { name: /^Docker$/ })
    .last()
    .click();
  await expect(dialog.getByRole("button", { name: "Imágenes Learned" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Volúmenes In progress" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: /^Redes Seen .*Dec 18/ })).toBeVisible();

  await dialog.getByRole("button", { name: "Compose" }).click();
  await dialog.getByRole("button", { name: "I've learned it" }).click();
  await expect(dialog.getByRole("button", { name: "Compose Learned" })).toHaveAttribute("aria-pressed", "true");
});

test("en Hoy se marcan varias ideas de un proyecto y quedan hechas también ahí", async ({ page, start }) => {
  const seed = learning();
  const idea = (id: string, text: string) => ({ id, text, done: false });
  await start({ ...seed, projects: [entity({ name: "Mi Rutina", position: 0, tasks: [idea("a", "Modo oscuro"), idea("b", "Arreglar el login"), idea("c", "Logo")] })] });
  const dialog = await openBlock(page, "Programar");
  // Los proyectos no aparecen hasta pedirlos.
  await expect(dialog.getByRole("button", { name: "Mi Rutina" })).toHaveCount(0);
  await dialog.getByRole("button", { name: "Projects" }).click();
  await dialog.getByRole("button", { name: "Mi Rutina" }).click();
  await dialog.getByRole("button", { name: "Modo oscuro", exact: true }).click();
  await dialog.getByRole("button", { name: "Arreglar el login", exact: true }).click();
  await dialog.getByLabel("Something else you did in Mi Rutina").fill("Publicar la app");
  await dialog.getByRole("button", { name: "Add to Mi Rutina" }).click();
  await expect(dialog.getByRole("button", { name: "Mi Rutina 3 today" })).toBeVisible();

  // Sacarla de lo hecho la vuelve a dejar pendiente.
  const today = dialog.getByRole("region", { name: "What you did today" });
  await today.getByRole("button", { name: "Remove Modo oscuro from today" }).click();
  await expect(today.getByText("Modo oscuro")).toHaveCount(0);

  await page.goto("/aprendizaje/proyectos");
  await page.getByRole("button", { name: "Mi Rutina 2 ideas to do" }).click();
  await expect(page.getByRole("checkbox", { name: "Modo oscuro: pending" })).toBeVisible();
  // Lo hecho no se mezcla con lo que falta: está aparte, cerrado.
  await expect(page.getByRole("checkbox")).toHaveCount(2);
  await page.getByRole("button", { name: "Completed 2" }).click();
  await expect(page.getByRole("checkbox", { name: "Arreglar el login: done" })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Publicar la app: done" })).toBeVisible();
});

test("las ideas se ordenan arrastrando, en Hoy y en Proyectos, sin marcarlas", async ({ page, start }) => {
  const tasks = ["Uno", "Dos", "Tres"].map((text) => ({ id: text, text, done: false }));
  await start({ ...learning(), projects: [entity({ name: "CVA", position: 0, tasks })] });
  const dialog = await openBlock(page, "Programar");
  await dialog.getByRole("button", { name: "Projects" }).click();
  await dialog.getByRole("button", { name: "CVA" }).click();
  const rows = dialog.getByRole("button", { name: /^(Uno|Dos|Tres)$/ });
  await rows.nth(2).scrollIntoViewIfNeeded();
  await dragRow(page, rows.nth(0), rows.nth(2));
  await expect(rows).toHaveText(["Dos", "Tres", "Uno"]);
  // Soltarla no cuenta como tocarla.
  for (const row of await rows.all()) await expect(row).toHaveAttribute("aria-pressed", "false");
  await rows.nth(0).click();
  await expect(rows.nth(0)).toHaveAttribute("aria-pressed", "true");
  await rows.nth(0).click();
  await expect(rows.nth(0)).toHaveAttribute("aria-pressed", "false");

  await page.goto("/aprendizaje/proyectos");
  await page.getByRole("button", { name: /^CVA/ }).click();
  const ideas = page.getByRole("button", { name: /Tap to edit/ });
  await expect(ideas).toHaveText(["Dos", "Tres", "Uno"]);
  await dragRow(page, ideas.nth(2), ideas.nth(0));
  await expect(ideas).toHaveText(["Uno", "Dos", "Tres"]);
  await ideas.nth(0).press("Alt+ArrowDown");
  await expect(ideas).toHaveText(["Dos", "Uno", "Tres"]);
  await expect.poll(async () => (await savedRows(page, "projects"))[0]?.tasks).toMatchObject([{ id: "Dos" }, { id: "Uno" }, { id: "Tres" }]);
  await page.reload();
  // El proyecto sigue abierto.
  await expect(ideas).toHaveText(["Dos", "Uno", "Tres"]);
  if (!isDesktop(page)) {
    await holdAndDrag(page, ideas.nth(0), ideas.nth(2));
    await expect(ideas).toHaveText(["Uno", "Tres", "Dos"]);
  }
});

test("cada proyecto tiene aparte sus ideas completadas, y se pueden volver a abrir", async ({ page, start }) => {
  const done = (id: string, text: string, doneOn?: string) => ({ id, text, done: true, ...(doneOn && { doneOn }) });
  await start({ projects: [entity({ name: "CVA", position: 0, tasks: [done("a", "Catálogo", "2026-12-01"), done("b", "Logo"), { id: "c", text: "Admin", done: false }] })] });
  await page.goto("/aprendizaje/proyectos");
  await page.getByRole("button", { name: /^CVA/ }).click();
  await page.getByRole("button", { name: "Completed 2" }).click();
  await expect(page.getByText("Tue, Dec 1")).toBeVisible();
  await page.getByRole("checkbox", { name: "Logo: done", exact: true }).click();
  await expect(page.getByRole("checkbox", { name: "Logo: pending" })).toBeVisible();

  // Al tildarla pasa a Completadas, y se puede deshacer.
  await page.getByRole("checkbox", { name: "Admin: pending" }).click();
  await expect(page.getByRole("list", { name: "Completed" }).getByRole("checkbox")).toHaveCount(2);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("checkbox", { name: "Admin: pending" })).toBeVisible();
});

test("en Hoy un solo campo busca lo que hiciste o lo anota", async ({ page, start }) => {
  await start(learning());
  const dialog = await openBlock(page, "Programar");
  const field = dialog.getByLabel("What did you do today?");
  await field.fill("volu");
  await dialog.getByRole("button", { name: /^Volúmenes/ }).click();
  const today = dialog.getByRole("region", { name: "What you did today" });
  await expect(today.getByText("Volúmenes")).toBeVisible();
  await field.fill("Leí sobre índices");
  await page.keyboard.press("Enter");
  await expect(today.getByText("Leí sobre índices")).toBeVisible();
  await expect(field).toHaveValue("");
});

test("anotar una idea desde Hoy aparece en el proyecto", async ({ page, start }) => {
  await start(learning());
  await page.getByRole("button", { name: "Add something", exact: true }).click();
  await page.getByRole("button", { name: "Idea", exact: true }).click();
  await page.getByLabel("Idea", { exact: true }).fill("Modo oscuro");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByText("Idea added to Mi Rutina")).toBeVisible();

  await page.goto("/aprendizaje/proyectos");
  await page.getByRole("button", { name: /^Mi Rutina/ }).click();
  await page.getByRole("checkbox", { name: "Modo oscuro: pending" }).click();
  await expect(page.getByRole("button", { name: "Completed 1" })).toBeVisible();
});

test("el + agrega varios seguidos, en el tema elegido, y se deshace el último", async ({ page, start }) => {
  await start(learning());
  await page.getByRole("button", { name: "Add something", exact: true }).click();
  const sheet = page.getByRole("dialog", { name: "Add something" });
  await sheet.getByRole("button", { name: "Concept", exact: true }).click();
  // Al elegir qué, ya se puede escribir.
  await expect(sheet.getByRole("textbox")).toBeFocused();
  for (const title of ["Volumes", "Networks"]) {
    await page.keyboard.type(title);
    await page.keyboard.press("Enter");
    await expect(sheet.getByRole("status")).toContainText(`“${title}” added to Docker`);
  }
  await sheet.getByRole("button", { name: "Undo" }).click();
  const titles = async () => (await savedRows(page, "topicItems")).filter((i) => i.deletedAt === null).map((i) => i.title);
  await expect.poll(titles).toContain("Volumes");
  await expect.poll(titles).not.toContain("Networks");
});

test("dentro de un tema se cambia el estado de un concepto y se agregan otros", async ({ page, start }) => {
  await start(learning());
  await page.goto("/aprendizaje/temas");
  await page.getByRole("button", { name: /^Backend/ }).click();
  await page.getByRole("button", { name: /^Docker/ }).click();
  const topic = page.getByRole("dialog", { name: "Docker" });
  await topic.getByRole("button", { name: /^Volúmenes: in progress/ }).click();
  await expect(topic.getByRole("button", { name: /^Volúmenes: learned/ })).toBeVisible();
  await topic.getByLabel("New concept").fill("Swarm");
  await topic.getByLabel("Add concept").click();
  await expect(topic.getByRole("button", { name: /^Swarm: to learn/ })).toBeVisible();
  await topic.getByLabel("Close").click();
  await expect(page.getByRole("button", { name: /^Docker.*2 of 5 learned/ })).toBeVisible();
});

test("una categoría abierta se renombra y se borra ahí mismo", async ({ page, start }) => {
  await start(learning());
  await page.goto("/aprendizaje/temas");
  await page.getByRole("button", { name: /^Backend/ }).click();
  await page.getByRole("button", { name: "Rename Backend" }).click();
  await page.getByLabel("Category name").fill("Servidores");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Servidores 1 topic" })).toBeVisible();
  // Sus temas no se pierden, así que no pregunta.
  await page.getByRole("button", { name: "Delete Servidores" }).click();
  await expect(page.getByRole("button", { name: /^Docker/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Servidores/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("button", { name: "Servidores 1 topic" })).toBeVisible();
});

test("un tema abierto se renombra, se mueve, ordena sus conceptos y se borra", async ({ page, start }) => {
  await start(learning());
  await page.goto("/aprendizaje/temas");
  await page.getByRole("button", { name: /^Backend/ }).click();
  await page.getByRole("button", { name: /^Docker/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Rename" }).click();
  await page.getByLabel("Topic name").fill("Contenedores");
  await page.keyboard.press("Enter");
  const topic = page.getByRole("dialog", { name: "Contenedores" });
  const concepts = topic.getByRole("button", { name: /^Concept: / });
  await dragRow(page, concepts.nth(0), concepts.nth(2));
  await expect(concepts).toHaveText(["Volúmenes", "Redes", "Imágenes", "Compose"]);

  await topic.getByRole("button", { name: "Move" }).click();
  await page.getByRole("dialog", { name: "Move “Contenedores” to…" }).getByRole("button", { name: "No category" }).click();
  await expect.poll(async () => (await savedRows(page, "topics"))[0]?.categoryId).toBe(null);
  await topic.getByRole("button", { name: "Delete", exact: true }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await expect(topic).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect.poll(async () => (await savedRows(page, "topics"))[0]?.deletedAt).toBe(null);
});

test("lo que se estaba escribiendo sigue ahí al volver", async ({ page, start }) => {
  await start(learning());
  await page.goto("/aprendizaje/proyectos");
  await page.getByRole("button", { name: /^Mi Rutina/ }).click();
  const idea = page.getByLabel("New idea for Mi Rutina");
  await idea.fill("Una idea a medio");
  await page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: "Gym" }).click();
  await expect(page).toHaveURL("/gym");
  await page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: "Learning" }).click();
  await expect(idea).toHaveValue("Una idea a medio");
  await page.reload();
  await expect(idea).toHaveValue("Una idea a medio");
  await idea.press("Enter");
  await expect(page.getByRole("checkbox", { name: "Una idea a medio: pending" })).toBeVisible();
  await page.reload();
  await expect(idea).toHaveValue("");
});

test("se suman todas las categorías, temas y proyectos que quieras", async ({ page, start }) => {
  await start(learning());
  await page.goto("/aprendizaje/temas");
  const add = async (kind: string, name: string) => {
    await page.getByRole("button", { name: "Add a category, topic or concept" }).click();
    const sheet = page.getByRole("dialog", { name: "Add something to learn" });
    await sheet.getByRole("button", { name: kind, exact: true }).click();
    await sheet.getByRole("textbox").fill(name);
    await page.keyboard.press("Enter");
    // Queda abierta para seguir agregando.
    await expect(sheet.getByRole("status")).toContainText(name);
    await sheet.getByRole("button", { name: "Close" }).click();
    await expect(sheet).toHaveCount(0);
  };
  for (const name of ["Frontend", "Redes", "Bases"]) {
    await add("Category", name);
    await expect(page.getByRole("button", { name: `${name} 0 topics` })).toBeVisible();
  }
  // Un tema va a la categoría que está abierta.
  await page.getByRole("button", { name: /^Frontend/ }).click();
  for (const name of ["React", "CSS"]) await add("Topic", name);
  await expect(page.getByRole("button", { name: "Frontend 2 topics" })).toBeVisible();

  await page.goto("/aprendizaje/proyectos");
  for (const name of ["CVA", "Juntada"]) {
    await page.getByRole("button", { name: "Add a project" }).click();
    await page.getByLabel("Name", { exact: true }).fill(name);
    await page.keyboard.press("Enter");
    await expect(page.getByRole("list", { name: "Projects" }).getByRole("button", { name, exact: true })).toBeVisible();
  }
});

test("en Hoy los temas se abren por categoría, y lo último queda a mano", async ({ page, start }) => {
  const seed = learning();
  const frontend = entity({ name: "Frontend", position: 1 });
  const react = entity({ name: "React", notes: "", position: 0, categoryId: frontend.id });
  await start({
    ...seed,
    topicCategories: [...seed.topicCategories!, frontend],
    topics: [...seed.topics!, react],
    topicItems: [...seed.topicItems!, entity({ topicId: react.id, title: "Hooks", status: 0, position: 0 })],
  });
  let dialog = await openBlock(page, "Programar");
  // Docker está porque se estudió otro día.
  await expect(dialog.getByRole("button", { name: "React" })).toHaveCount(0);
  await dialog.getByRole("button", { name: "Topics" }).click();
  await expect(dialog.getByRole("button", { name: "React" })).toHaveCount(0);
  await dialog.getByRole("button", { name: "Frontend 1 topic" }).click();
  await dialog.getByRole("button", { name: "React" }).click();
  await expect(dialog.getByRole("button", { name: "Hooks" })).toBeVisible();

  await page.reload();
  dialog = await openBlock(page, "Programar");
  await dialog.getByRole("button", { name: "React" }).click();
  await dialog.getByRole("button", { name: "Hooks" }).click();
  await expect(dialog.getByRole("region", { name: "What you did today" }).getByText("Hooks")).toBeVisible();
});

test("los proyectos muestran sus ideas al tocarlos; en el celular arrancan cerrados", async ({ page, start }) => {
  await start(learning());
  await page.goto("/aprendizaje/proyectos");
  const project = page.getByRole("button", { name: /^Mi Rutina/ });
  if (!isDesktop(page)) {
    await expect(project).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByLabel("New idea for Mi Rutina")).toHaveCount(0);
  }
  await project.click();
  await page.getByLabel("New idea for Mi Rutina").fill("Arreglar el login");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("checkbox", { name: "Arreglar el login: pending" })).toBeVisible();
  await expect(page.getByLabel("New idea for Mi Rutina")).toHaveValue("");

  // Cerrado muestra cuántas quedan.
  if (!isDesktop(page)) {
    await project.click();
    await expect(page.getByRole("checkbox")).toHaveCount(0);
  }
  await expect(page.getByRole("button", { name: "Mi Rutina 1 idea to do" })).toBeVisible();

  // Uno nuevo queda abierto para anotarle ideas.
  await page.getByRole("button", { name: "Add a project" }).click();
  await page.getByLabel("Name", { exact: true }).fill("Juntada");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByLabel("New idea for Juntada")).toBeVisible();
});

test("un proyecto abierto se renombra y se borra ahí mismo", async ({ page, start }) => {
  const seed = learning();
  await start({ ...seed, projects: [entity({ name: "Mi Rutina", position: 0, tasks: [{ id: "a", text: "Logo", done: false }] })] });
  await page.goto("/aprendizaje/proyectos");
  await page.getByRole("button", { name: /^Mi Rutina/ }).click();
  await page.getByRole("button", { name: "Rename Mi Rutina" }).click();
  await page.getByLabel("Project name").fill("My Routine");
  await page.keyboard.press("Enter");
  // Con ideas adentro, pregunta antes.
  await page.getByRole("button", { name: "Delete My Routine" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("What are you working on?")).toBeVisible();
});

test("un tema se lleva a otra categoría, y las categorías se ordenan, manteniendo apretado", async ({ page, start }) => {
  const [backend, frontend, redes] = ["Backend", "Frontend", "Redes"].map((name, position) => entity({ name, position }));
  const topic = (name: string, position: number) => entity({ name, notes: "", position, categoryId: backend!.id });
  await start({ topicCategories: [backend!, frontend!, redes!], topics: [topic("Docker", 0), topic("SQL", 1)] });
  await page.goto("/aprendizaje/temas");
  const move = isDesktop(page) ? dragRow : holdAndDrag;
  const folder = (name: string) => page.getByRole("button", { name: new RegExp(`^${name}`) });
  await folder("Backend").click();
  await move(page, folder("Docker"), folder("Frontend"));
  await expect(page.getByText("“Docker” moved to Frontend")).toBeVisible();
  // Soltarlo no cuenta como tocarlo: no se abre.
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Backend 1 topic" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Frontend 1 topic" })).toBeVisible();

  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("button", { name: "Backend 2 topics" })).toBeVisible();

  const order = page.getByRole("list", { name: "Categories" }).getByRole("button", { name: /^(Backend|Frontend|Redes)/ });
  await move(page, folder("Redes"), folder("Backend"));
  await expect(order).toHaveText([/Redes/, /Backend/, /Frontend/]);
  await expect.poll(async () => (await savedRows(page, "topicCategories")).find((c) => c.name === "Redes")?.position).toBe(0);
  await page.reload();
  await expect(order).toHaveText([/Redes/, /Backend/, /Frontend/]);
  await order.nth(0).press("Alt+ArrowDown");
  await expect(order).toHaveText([/Backend/, /Redes/, /Frontend/]);
});

test("al agregar un tema se elige su categoría o se crea una", async ({ page, start }) => {
  await start(learning());
  await page.goto("/aprendizaje/temas");
  await page.getByRole("button", { name: /^Backend/ }).click();
  const add = page.getByRole("button", { name: "Add a category, topic or concept" });
  const save = page.getByRole("button", { name: "Add", exact: true });
  await add.click();
  await page.getByRole("button", { name: "Topic", exact: true }).click();
  // Sugiere la que estabas viendo.
  await expect(page.getByRole("dialog").getByRole("button", { name: "Backend" })).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("Topic", { exact: true }).last().fill("SQL");
  await save.click();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("button", { name: "Backend 2 topics" })).toBeVisible();

  await add.click();
  await page.getByRole("button", { name: "Topic", exact: true }).click();
  await page.getByLabel("Topic", { exact: true }).last().fill("React");
  await page.getByRole("button", { name: "New category" }).click();
  await page.getByLabel("Category name").fill("Frontend");
  await save.click();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("button", { name: "Frontend 1 topic" })).toBeVisible();
});

test("los proyectos se ordenan manteniéndolos apretados", async ({ page, start }) => {
  await start({ projects: ["CVA", "Juntada", "Mi Rutina"].map((name, position) => entity({ name, position, tasks: [{ id: name, text: `Idea de ${name}`, done: false }] })) });
  await page.goto("/aprendizaje/proyectos");
  const projects = page.getByRole("list", { name: "Projects" }).getByRole("button", { name: /idea to do$/ });
  // Abierto en el celular se cierra al levantarlo, para que entre en la pantalla.
  await projects.nth(0).click();
  await (isDesktop(page) ? dragRow : holdAndDrag)(page, projects.nth(2), projects.nth(0));
  await expect(projects).toHaveText([/Mi Rutina/, /CVA/, /Juntada/]);
  await expect.poll(async () => (await savedRows(page, "projects")).find((p) => p.name === "Mi Rutina")).toMatchObject({ position: 0, tasks: [{ text: "Idea de Mi Rutina" }] });
});
