import { beforeEach, describe, expect, it } from "vitest";
import { AppDatabase, setDbForTesting } from "@/shared/infrastructure/db";
import { describeStudyLog } from "../domain/learning";
import { LocalLearningRepository } from "./local-learning.repository";

describe("aprendizaje del día (local)", () => {
  beforeEach(() => setDbForTesting(new AppDatabase(`test-${crypto.randomUUID()}`)));

  it("una cuenta nueva no tiene temas ni proyectos de ejemplo", async () => {
    const { topics, items, projects } = await new LocalLearningRepository().load();
    expect([topics, items, projects]).toEqual([[], [], []]);
  });

  it("lo anotado vale solo para ese día: al día siguiente arranca vacío", async () => {
    const repo = new LocalLearningRepository();
    const project = await repo.addProject("Juntada");
    await repo.toggleStudy("2026-12-16", "project", project.id);

    expect(await repo.studyDay("2026-12-16")).toHaveLength(1);
    expect(await repo.studyDay("2026-12-17")).toHaveLength(0);
    // El proyecto sigue en la lista.
    expect((await repo.load()).projects.map((p) => p.name)).toEqual(["Juntada"]);
  });

  it("tocar de nuevo lo quita y el estado del concepto no cambia", async () => {
    const repo = new LocalLearningRepository();
    const topic = await repo.addTopic("Docker");
    const item = await repo.addItem(topic.id, "Imágenes vs. contenedores");
    const topics = [topic];

    await repo.toggleStudy("2026-12-16", "item", item.id);
    const [log] = await repo.studyDay("2026-12-16");
    expect(describeStudyLog(log!, await repo.load())).toEqual({ title: item.title, context: `Topic · ${topics[0]!.name}` });

    await repo.toggleStudy("2026-12-16", "item", item.id);
    expect(await repo.studyDay("2026-12-16")).toHaveLength(0);
    expect((await repo.load()).items.find((i) => i.id === item.id)?.status).toBe(item.status);
  });

  it("dos ideas anotadas seguidas en un proyecto no se pisan", async () => {
    const repo = new LocalLearningRepository();
    const project = await repo.addProject("Mi Rutina");
    await Promise.all([
      repo.updateProjectTasks(project.id, (tasks) => [...tasks, { id: "a", text: "Agregar modo oscuro", done: false }]),
      repo.updateProjectTasks(project.id, (tasks) => [...tasks, { id: "b", text: "Arreglar el login", done: false }]),
    ]);
    const saved = (await repo.load()).projects.find((p) => p.id === project.id);
    expect(saved?.tasks.map((t) => t.text)).toEqual(["Agregar modo oscuro", "Arreglar el login"]);
  });

  it("el mismo concepto se anota por separado en dos bloques de aprendizaje del mismo día", async () => {
    const repo = new LocalLearningRepository();
    const topic = await repo.addTopic("Docker");
    const item = await repo.addItem(topic.id, "Volúmenes");
    await repo.toggleStudy("2026-12-21", "item", item.id, { block: { id: "manana", first: true } });
    await repo.toggleStudy("2026-12-21", "item", item.id, { block: { id: "tarde", first: false } });
    expect((await repo.studyDay("2026-12-21")).map((l) => l.blockId).sort()).toEqual(["manana", "tarde"]);
    // Desmarcar en uno no toca el otro.
    await repo.toggleStudy("2026-12-21", "item", item.id, { block: { id: "manana", first: true } });
    expect((await repo.studyDay("2026-12-21")).map((l) => l.blockId)).toEqual(["tarde"]);
  });

  it("lo anotado antes de tener bloques se desmarca desde el primer bloque del día", async () => {
    const repo = new LocalLearningRepository();
    const topic = await repo.addTopic("Docker");
    const item = await repo.addItem(topic.id, "Volúmenes");
    await repo.toggleStudy("2026-12-10", "item", item.id);
    await repo.toggleStudy("2026-12-10", "item", item.id, { block: { id: "manana", first: true } });
    expect(await repo.studyDay("2026-12-10")).toEqual([]);
  });

  it("varias ideas del mismo proyecto quedan hechas el mismo día; destildar una no toca las otras", async () => {
    const repo = new LocalLearningRepository();
    const project = await repo.addProject("CVA");
    await repo.updateProjectTasks(project.id, () => ["a", "b", "c"].map((id) => ({ id, text: id, done: false })));
    const block = { id: "manana", first: true };
    // A la vez, como al tocarlas rápido.
    await Promise.all(["a", "b", "c"].map((id) => repo.setIdeaDone("2026-12-26", project.id, id, true, block)));
    await repo.setIdeaDone("2026-12-26", project.id, "b", false, block);
    expect((await repo.studyDay("2026-12-26")).map((l) => l.taskId).sort()).toEqual(["a", "c"]);
    const saved = (await repo.load()).projects.find((p) => p.id === project.id);
    expect(saved?.tasks).toEqual([
      { id: "a", text: "a", done: true, doneOn: "2026-12-26" },
      { id: "b", text: "b", done: false },
      { id: "c", text: "c", done: true, doneOn: "2026-12-26" },
    ]);
  });
});
