import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";
import { t } from "@/shared/i18n";
import { matches } from "@/shared/lib/text";

export const topicSchema = baseEntitySchema.extend({
  name: z.string().min(1),
  notes: z.string(),
  /** Orden dentro de su categoría. */
  position: z.number().int(),
  /** Categoría a la que pertenece; null = sin categoría todavía. */
  categoryId: z.uuid().nullable().default(null),
});
export type Topic = z.infer<typeof topicSchema>;

/** Agrupa temas, ej. Backend → Docker, SQL. */
export const topicCategorySchema = baseEntitySchema.extend({
  name: z.string().min(1),
  position: z.number().int(),
});
export type TopicCategory = z.infer<typeof topicCategorySchema>;

/** Algo que aprendiste o hiciste un día, escrito libre, sin ser un concepto de un tema. */
export const learningNoteSchema = baseEntitySchema.extend({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  text: z.string().min(1),
  /** Bloque de Hoy donde se anotó; sin bloque: el primero de aprendizaje del día. */
  blockId: z.string().min(1).optional(),
});
export type LearningNote = z.infer<typeof learningNoteSchema>;

/** 0 = por aprender, 1 = aprendiendo, 2 = aprendido. */
const itemStatusSchema = z.union([z.literal(0), z.literal(1), z.literal(2)]);
export type ItemStatus = z.infer<typeof itemStatusSchema>;

export const topicItemSchema = baseEntitySchema.extend({
  topicId: z.uuid(),
  title: z.string().min(1),
  status: itemStatusSchema,
  /** Orden dentro del tema; null = todavía no se ordenó (va al final, por fecha). */
  position: z.number().int().nullable().default(null),
});
export type TopicItem = z.infer<typeof topicItemSchema>;

/** Concepto anotado al pasar, todavía sin decidir si se aprende. */
export const inboxItemSchema = baseEntitySchema.extend({
  title: z.string().min(1),
});
export type InboxItem = z.infer<typeof inboxItemSchema>;

/** Idea para un proyecto: un cambio o algo para agregar. Se tilda cuando la hiciste. */
const projectTaskSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  done: z.boolean(),
  /** Qué día se hizo. Las de antes no lo tienen. */
  doneOn: z.string().optional(),
});
export type ProjectTask = z.infer<typeof projectTaskSchema>;

/** Proyecto en el que vas avanzando (la lista se mantiene; lo de cada día, no). */
export const projectSchema = baseEntitySchema.extend({
  name: z.string().min(1),
  position: z.number().int(),
  /** Ideas pendientes y hechas, en el orden en que se anotaron. */
  tasks: z.array(projectTaskSchema).default([]),
});
export type Project = z.infer<typeof projectSchema>;

/**
 * Lo que hiciste en un día de aprendizaje: estudiar un concepto de un tema o avanzar un proyecto.
 * Va atado a la fecha, así cada día arranca vacío; los temas y proyectos quedan como estaban.
 */
export const studyLogSchema = baseEntitySchema.extend({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  target: z.enum(["item", "project"]),
  /** Id del concepto o del proyecto. */
  refId: z.uuid(),
  /** Solo en proyectos: qué idea se hizo. Sin ella, se avanzó en el proyecto en general. */
  taskId: z.string().min(1).optional(),
  /** Bloque de Hoy donde se anotó (si el día tiene varios de aprendizaje). Sin bloque: el primero del día. */
  blockId: z.string().min(1).optional(),
});
export type StudyLog = z.infer<typeof studyLogSchema>;

/** Nombre legible de lo que se hizo, para mostrar en Hoy. null si ya no existe. */
export function describeStudyLog(log: StudyLog, data: { topics: Topic[]; items: TopicItem[]; projects: Project[] }): { title: string; context: string } | null {
  if (log.target === "project") {
    const project = data.projects.find((p) => p.id === log.refId);
    if (!project) return null;
    // Si la idea se borró después, queda al menos el proyecto.
    const task = project.tasks.find((t) => t.id === log.taskId);
    return task ? { title: task.text, context: project.name } : { title: project.name, context: t("Project") };
  }
  const item = data.items.find((i) => i.id === log.refId);
  if (!item) return null;
  const topic = data.topics.find((t) => t.id === item.topicId);
  return { title: item.title, context: topic?.name ?? t("Topic") };
}

/** Un resultado de buscar qué hiciste: un concepto, un proyecto o una idea. */
export type StudyMatch = { kind: "item"; item: TopicItem; topic: Topic } | { kind: "project"; project: Project } | { kind: "idea"; project: Project; task: ProjectTask };

/**
 * Busca entre las ideas, los proyectos y los conceptos. El nombre de un tema trae todos sus conceptos.
 * Las ideas ya hechas no aparecen, salvo las de `today` (las que se marcaron hoy).
 */
export function searchStudy(query: string, data: { topics: Topic[]; items: TopicItem[]; projects: Project[] }, date: string): StudyMatch[] {
  if (!query.trim()) return [];
  const ideas = data.projects.flatMap((project) =>
    openIdeas(project, date)
      .filter((task) => matches(task.text, query))
      .map((task): StudyMatch => ({ kind: "idea", project, task })),
  );
  const projects = data.projects.filter((p) => matches(p.name, query)).map((project): StudyMatch => ({ kind: "project", project }));
  const concepts = data.topics.flatMap((topic) =>
    sortItems(data.items.filter((i) => i.topicId === topic.id))
      .filter((item) => matches(topic.name, query) || matches(item.title, query))
      .map((item): StudyMatch => ({ kind: "item", item, topic })),
  );
  return [...ideas, ...projects, ...concepts];
}

/** La idea tildada ese día, o de vuelta pendiente (null). */
export function markIdea({ doneOn: _before, ...task }: ProjectTask, doneOn: string | null): ProjectTask {
  return doneOn === null ? { ...task, done: false } : { ...task, done: true, doneOn };
}

/** Ideas para marcar en Hoy: las pendientes y las que se hicieron ese día, en su lugar. */
export function openIdeas(project: Project, date: string): ProjectTask[] {
  return project.tasks.filter((t) => !t.done || t.doneOn === date);
}

/** Mueve una idea al lugar de otra, al arrastrarla. Las que no están a la vista (ya hechas) quedan donde estaban respecto del resto. */
export function moveIdea(tasks: ProjectTask[], fromId: string, toId: string): ProjectTask[] {
  const from = tasks.findIndex((t) => t.id === fromId);
  const to = tasks.findIndex((t) => t.id === toId);
  const moved = tasks[from];
  if (!moved || to < 0) return tasks;
  const next = tasks.filter((t) => t.id !== fromId);
  next.splice(to, 0, moved);
  return next;
}

/** Las ideas ya hechas de un proyecto, lo más nuevo primero. */
export function completedIdeas(project: Project): ProjectTask[] {
  return project.tasks.filter((task) => task.done).sort((a, b) => (b.doneOn ?? "").localeCompare(a.doneOn ?? ""));
}

/** Las ideas hechas antes de guardar el día en cada una lo toman de lo anotado en Hoy, si está. */
export function withIdeaDays(projects: Project[], logs: StudyLog[]): Project[] {
  const days = new Map<string, string>();
  for (const { taskId, date } of logs) if (taskId && date > (days.get(taskId) ?? "")) days.set(taskId, date);
  if (days.size === 0) return projects;
  return projects.map((p) => ({
    ...p,
    tasks: p.tasks.map((t) => {
      const day = days.get(t.id);
      return t.done && !t.doneOn && day ? { ...t, doneOn: day } : t;
    }),
  }));
}

/** Última vez que viste cada concepto antes de `today` (id → fecha). */
export function lastSeen(logs: Array<Pick<StudyLog, "target" | "refId" | "date">>, today: string): Map<string, string> {
  const seen = new Map<string, string>();
  for (const log of logs) {
    if (log.target !== "item" || log.date >= today) continue;
    if (log.date > (seen.get(log.refId) ?? "")) seen.set(log.refId, log.date);
  }
  return seen;
}

/**
 * Los proyectos y temas en los que estuviste, lo último primero (ids): el que abriste recién y los de lo anotado en Hoy.
 * Los que se borraron no van.
 */
export function recentPlaces(logs: StudyLog[], data: { topics: Topic[]; items: TopicItem[]; projects: Project[] }, lastOpened: string, max = 3): string[] {
  const topicOf = new Map(data.items.map((item) => [item.id, item.topicId]));
  const existing = new Set([...data.projects, ...data.topics].map((x) => x.id));
  const worked = [...logs].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((log) => (log.target === "project" ? log.refId : topicOf.get(log.refId)));
  const places = [lastOpened, ...worked].filter((id): id is string => id !== undefined && existing.has(id));
  return [...new Set(places)].slice(0, max);
}

export const STATUS_LABELS: Record<ItemStatus, string> = {
  0: t("to learn"),
  1: t("in progress"),
  2: t("learned"),
};

export function nextStatus(status: ItemStatus): ItemStatus {
  return ((status + 1) % 3) as ItemStatus;
}

export function topicProgress(items: TopicItem[]): { learned: number; total: number } {
  return { learned: items.filter((i) => i.status === 2).length, total: items.length };
}

/** Temas de una categoría (null = sin categoría), en su orden. */
export function topicsIn(topics: Topic[], categoryId: string | null): Topic[] {
  return topics.filter((t) => t.categoryId === categoryId).sort((a, b) => a.position - b.position);
}

/**
 * Mover un tema a una categoría y una posición (al arrastrarlo). Devuelve los temas que cambian,
 * con las posiciones renumeradas en la categoría de destino (y en la de origen, si es otra).
 */
export function moveTopic(topics: Topic[], topicId: string, categoryId: string | null, index: number): Topic[] {
  const moving = topics.find((t) => t.id === topicId);
  if (!moving) return [];
  const target = topicsIn(topics, categoryId).filter((t) => t.id !== topicId);
  target.splice(Math.max(0, Math.min(index, target.length)), 0, { ...moving, categoryId });
  const changed: Topic[] = [];
  target.forEach((t, position) => {
    const original = topics.find((o) => o.id === t.id);
    if (original && (original.position !== position || original.categoryId !== categoryId)) changed.push({ ...original, categoryId, position });
  });
  if (moving.categoryId !== categoryId) {
    topicsIn(topics, moving.categoryId)
      .filter((t) => t.id !== topicId)
      .forEach((t, position) => {
        if (t.position !== position) changed.push({ ...t, position });
      });
  }
  return changed;
}

/** Conceptos de un tema en su orden: primero los ordenados a mano, después el resto por fecha. */
export function sortItems(items: TopicItem[]): TopicItem[] {
  return [...items].sort((a, b) => (a.position ?? Number.MAX_SAFE_INTEGER) - (b.position ?? Number.MAX_SAFE_INTEGER) || a.createdAt.localeCompare(b.createdAt));
}

/**
 * Mover un elemento de una lista ordenada (al arrastrarlo) y renumerar sus posiciones.
 * Devuelve solo los que cambiaron de posición.
 */
export function reorder<T extends { id: string; position: number | null }>(list: T[], fromId: string, toId: string): T[] {
  const from = list.findIndex((x) => x.id === fromId);
  const to = list.findIndex((x) => x.id === toId);
  if (from < 0 || to < 0 || from === to) return [];
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved as T);
  return next.flatMap((x, position) => (x.position === position ? [] : [{ ...x, position }]));
}

/**
 * ¿Esto se anotó en este bloque? Lo anotado sin bloque (lo de antes, o lo marcado desde Aprendizaje)
 * cuenta para el primer bloque de aprendizaje del día.
 */
export function belongsToBlock(entry: { blockId?: string | undefined }, blockId: string, isFirstStudyBlock: boolean): boolean {
  return entry.blockId ? entry.blockId === blockId : isFirstStudyBlock;
}
