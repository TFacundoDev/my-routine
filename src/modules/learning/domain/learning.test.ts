import { describe, expect, it } from "vitest";
import { createEntity } from "@/shared/domain/entity";
import { belongsToBlock, describeStudyLog, moveTopic, nextStatus, reorder, searchStudy, sortItems, topicProgress, topicsIn, type Project, type StudyLog, type Topic, type TopicItem, lastSeen, completedIdeas, markIdea, moveIdea, openIdeas, recentPlaces, withIdeaDays } from "./learning";

describe("aprendizaje", () => {
  it("el estado rota: por aprender → aprendiendo → aprendido → por aprender", () => {
    expect(nextStatus(0)).toBe(1);
    expect(nextStatus(1)).toBe(2);
    expect(nextStatus(2)).toBe(0);
  });

  it("cuenta lo aprendido de un tema", () => {
    const item = (status: 0 | 1 | 2) => createEntity<TopicItem>({ topicId: crypto.randomUUID(), title: "x", status, position: null });
    expect(topicProgress([item(2), item(1), item(0), item(2)])).toEqual({ learned: 2, total: 4 });
  });
});

const base = { createdAt: "2026-12-21T00:00:00.000Z", updatedAt: "2026-12-21T00:00:00.000Z", deletedAt: null };
const topic = (id: string, position: number, categoryId: string | null = null): Topic => ({ ...base, id, name: id, notes: "", position, categoryId });
const item = (id: string, topicId: string, status: 0 | 1 | 2): TopicItem => ({ ...base, id, topicId, title: id, status, position: null });

const A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

describe("temas por categoría", () => {
  const topics = [topic("docker", 0, A), topic("sql", 1, A), topic("redis", 2, A), topic("react", 0)];

  it("lista los temas de cada categoría en su orden", () => {
    expect(topicsIn(topics, A).map((t) => t.id)).toEqual(["docker", "sql", "redis"]);
    expect(topicsIn(topics, null).map((t) => t.id)).toEqual(["react"]);
  });

  it("arrastrar dentro de la categoría renumera solo los que cambian", () => {
    const changed = moveTopic(topics, "redis", A, 0);
    expect(changed.map((t) => [t.id, t.position])).toEqual([
      ["redis", 0],
      ["docker", 1],
      ["sql", 2],
    ]);
  });

  it("pasar a otra categoría lo pone al final y cierra el hueco que deja", () => {
    const changed = moveTopic(topics, "docker", null, Number.MAX_SAFE_INTEGER);
    expect(changed).toContainEqual(expect.objectContaining({ id: "docker", categoryId: null, position: 1 }));
    expect(changed).toContainEqual(expect.objectContaining({ id: "sql", position: 0 }));
    expect(changed).toContainEqual(expect.objectContaining({ id: "redis", position: 1 }));
  });
});

describe("buscar lo que hiciste", () => {
  const project = (id: string, tasks: Project["tasks"]): Project => ({ ...base, id, name: id, position: 0, tasks });
  const cva = project("CVA", [
    { id: "login", text: "Arreglar el login", done: false },
    { id: "logo", text: "Logo nuevo", done: true },
  ]);
  const data = { topics: [topic("Docker", 0)], items: [item("Imágenes", "Docker", 1), item("Volúmenes", "Docker", 0)], projects: [cva] };
  const found = (query: string, date = "2026-12-26") => searchStudy(query, data, date).map((m) => (m.kind === "idea" ? m.task.id : m.kind === "project" ? m.project.id : m.item.id));

  it("encuentra ideas, proyectos y conceptos; el nombre de un tema trae los suyos", () => {
    expect(found("login")).toEqual(["login"]);
    expect(found("cva")).toEqual(["CVA"]);
    expect(found("volu")).toEqual(["Volúmenes"]);
    expect(found("docker")).toEqual(["Imágenes", "Volúmenes"]);
    expect(found(" ")).toEqual([]);
  });

  it("las ideas ya hechas no aparecen, salvo las que marcaste hoy", () => {
    expect(found("logo")).toEqual([]);
    const done = { ...data, projects: [project("CVA", [markIdea({ id: "logo", text: "Logo nuevo", done: false }, "2026-12-26")])] };
    expect(searchStudy("logo", done, "2026-12-26")).toHaveLength(1);
    expect(searchStudy("logo", done, "2026-12-27")).toHaveLength(0);
  });

  it("lo hecho en un proyecto dice la idea; si se borró, queda el proyecto", () => {
    const log = { ...base, id: "l", date: "2026-12-21", target: "project" as const, refId: "CVA" };
    expect(describeStudyLog({ ...log, taskId: "login" }, data)).toEqual({ title: "Arreglar el login", context: "CVA" });
    expect(describeStudyLog({ ...log, taskId: "borrada" }, data)).toEqual({ title: "CVA", context: "Project" });
  });
});

describe("ideas completadas", () => {
  const idea = (id: string, doneOn?: string) => ({ id, text: id, done: true, ...(doneOn ? { doneOn } : {}) });
  const project = (id: string, tasks: Project["tasks"]): Project => ({ ...base, id, name: id, position: 0, tasks });
  const projects = [project("CVA", [idea("hoy", "2026-12-26"), idea("ayer", "2026-12-25"), { id: "falta", text: "falta", done: false }]), project("Juntada", [idea("vieja"), idea("ayer-2", "2026-12-25")])];

  it("van aparte de lo que falta, lo más nuevo primero", () => {
    expect(completedIdeas(projects[0]!).map((t) => t.id)).toEqual(["hoy", "ayer"]);
    expect(completedIdeas(projects[1]!).map((t) => t.id)).toEqual(["ayer-2", "vieja"]);
  });

  it("en Hoy se ven las que faltan y las de ese día", () => {
    expect(openIdeas(projects[0]!, "2026-12-26").map((t) => t.id)).toEqual(["hoy", "falta"]);
    expect(openIdeas(projects[0]!, "2026-12-27").map((t) => t.id)).toEqual(["falta"]);
  });

  it("arrastrar una idea la pone en el lugar de la otra, con las ya hechas en el medio", () => {
    const tasks = ["a", "hecha", "b", "c"].map((id) => ({ id, text: id, done: id === "hecha" }));
    const ids = (from: string, to: string) => moveIdea(tasks, from, to).map((t) => t.id);
    expect(ids("a", "c")).toEqual(["hecha", "b", "c", "a"]);
    expect(ids("c", "a")).toEqual(["c", "a", "hecha", "b"]);
    expect(ids("a", "borrada")).toEqual(["a", "hecha", "b", "c"]);
  });

  it("dejarla pendiente le saca el día, y las de antes lo toman de lo anotado", () => {
    expect(markIdea(idea("a", "2026-12-25"), null)).toEqual({ id: "a", text: "a", done: false });
    const log = { ...base, id: "l", date: "2026-12-22", target: "project" as const, refId: "Juntada", taskId: "vieja" };
    expect(withIdeaDays(projects, [log])[1]?.tasks[0]).toMatchObject({ doneOn: "2026-12-22" });
  });
});

describe("ordenar arrastrando", () => {
  it("mueve un elemento y devuelve solo los que cambiaron de posición", () => {
    const list = [
      { id: "a", position: 0 },
      { id: "b", position: 1 },
      { id: "c", position: 2 },
    ];
    expect(reorder(list, "c", "a")).toEqual([
      { id: "c", position: 0 },
      { id: "a", position: 1 },
      { id: "b", position: 2 },
    ]);
    expect(reorder(list, "a", "a")).toEqual([]);
  });

  it("los conceptos ordenados a mano van primero; los nuevos, al final por fecha", () => {
    const at = (id: string, position: number | null, createdAt: string): TopicItem => ({ ...base, id, topicId: "t", title: id, status: 0, position, createdAt });
    const sorted = sortItems([at("nuevo", null, "2026-12-22T00:00:00.000Z"), at("segundo", 1, "2026-12-01T00:00:00.000Z"), at("primero", 0, "2026-12-05T00:00:00.000Z")]);
    expect(sorted.map((i) => i.id)).toEqual(["primero", "segundo", "nuevo"]);
  });
});

describe("aprendizaje por bloque", () => {
  it("lo anotado en un bloque es de ese bloque; lo anotado sin bloque, del primero del día", () => {
    expect(belongsToBlock({ blockId: "tarde" }, "tarde", false)).toBe(true);
    expect(belongsToBlock({ blockId: "tarde" }, "manana", true)).toBe(false);
    expect(belongsToBlock({}, "manana", true)).toBe(true);
    expect(belongsToBlock({}, "tarde", false)).toBe(false);
  });
});

describe("conceptos ya vistos", () => {
  it("guarda la última fecha anterior a hoy de cada concepto", () => {
    const seen = lastSeen(
      [
        { target: "item", refId: "a", date: "2026-12-01" },
        { target: "item", refId: "a", date: "2026-12-10" },
        { target: "item", refId: "b", date: "2026-12-25" },
        { target: "project", refId: "p", date: "2026-12-02" },
      ],
      "2026-12-25",
    );
    expect([...seen]).toEqual([["a", "2026-12-10"]]);
  });
});

describe("seguir donde quedaste", () => {
  const project = (id: string): Project => ({ ...base, id, name: id, position: 0, tasks: [] });
  const data = { projects: [project("CVA"), project("Juntada")], topics: [topic("docker", 0), topic("sql", 1)], items: [item("redes", "docker", 0), item("índices", "sql", 0)] };
  const log = (target: StudyLog["target"], refId: string, day: string): StudyLog => ({ ...base, id: refId + day, target, refId, date: day, createdAt: `${day}T10:00:00.000Z` });
  const logs = [log("project", "CVA", "2026-12-20"), log("item", "redes", "2026-12-22"), log("project", "CVA", "2026-12-23"), log("project", "borrado", "2026-12-24"), log("item", "índices", "2026-12-19")];

  it("lo último primero, sin repetir ni mostrar lo que se borró", () => {
    expect(recentPlaces(logs, data, "")).toEqual(["CVA", "docker", "sql"]);
    expect(recentPlaces(logs, data, "borrado")).toEqual(["CVA", "docker", "sql"]);
  });

  it("lo que abriste recién va antes, aunque no hayas marcado nada", () => {
    expect(recentPlaces(logs, data, "Juntada")).toEqual(["Juntada", "CVA", "docker"]);
  });
});
