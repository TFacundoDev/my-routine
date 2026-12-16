import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";

export const topicSchema = baseEntitySchema.extend({
  name: z.string().min(1),
  notes: z.string(),
  position: z.number().int(),
});
export type Topic = z.infer<typeof topicSchema>;

/** 0 = por aprender, 1 = aprendiendo, 2 = aprendido. */
export const itemStatusSchema = z.union([z.literal(0), z.literal(1), z.literal(2)]);
export type ItemStatus = z.infer<typeof itemStatusSchema>;

export const topicItemSchema = baseEntitySchema.extend({
  topicId: z.uuid(),
  title: z.string().min(1),
  status: itemStatusSchema,
});
export type TopicItem = z.infer<typeof topicItemSchema>;

/** Concepto anotado al pasar, todavía sin decidir si se aprende. */
export const inboxItemSchema = baseEntitySchema.extend({
  title: z.string().min(1),
});
export type InboxItem = z.infer<typeof inboxItemSchema>;

/** Proyecto en el que vas avanzando (la lista se mantiene; lo de cada día, no). */
export const projectSchema = baseEntitySchema.extend({
  name: z.string().min(1),
  position: z.number().int(),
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
});
export type StudyLog = z.infer<typeof studyLogSchema>;

/** Nombre legible de lo que se hizo, para mostrar en Hoy. null si ya no existe. */
export function describeStudyLog(log: StudyLog, data: { topics: Topic[]; items: TopicItem[]; projects: Project[] }): { title: string; context: string } | null {
  if (log.target === "project") {
    const project = data.projects.find((p) => p.id === log.refId);
    return project ? { title: project.name, context: "Proyecto" } : null;
  }
  const item = data.items.find((i) => i.id === log.refId);
  if (!item) return null;
  const topic = data.topics.find((t) => t.id === item.topicId);
  return { title: item.title, context: topic ? `Tema · ${topic.name}` : "Tema" };
}

export const STATUS_LABELS: Record<ItemStatus, string> = {
  0: "por aprender",
  1: "aprendiendo",
  2: "aprendido",
};

export function nextStatus(status: ItemStatus): ItemStatus {
  return ((status + 1) % 3) as ItemStatus;
}

export function topicProgress(items: TopicItem[]): { learned: number; total: number } {
  return { learned: items.filter((i) => i.status === 2).length, total: items.length };
}

/** Temas de ejemplo para el primer uso (se pueden borrar o editar). */
export const SEED_TOPICS: Array<{ name: string; items: Array<[string, ItemStatus]> }> = [
  {
    name: "Docker",
    items: [["Qué problema resuelve", 0], ["Imágenes vs. contenedores", 0], ["Escribir un Dockerfile", 0], ["Volúmenes y redes", 0], ["docker compose", 0], ["Dockerizar Juntada", 0]],
  },
  {
    name: "AWS",
    items: [["Cuenta y alerta de gastos", 0], ["IAM: usuarios y permisos", 0], ["EC2", 0], ["S3", 0], ["RDS", 0], ["Desplegar una API", 0]],
  },
  {
    name: "Arquitectura de software",
    items: [["Capas vs. Clean Architecture", 0], ["Inyección de dependencias", 0], ["Patrón repositorio", 0], ["Escribir ADRs", 0]],
  },
  {
    name: "Testing",
    items: [["Tests unitarios con xUnit", 0], ["Mocks", 0], ["Tests de integración", 0], ["Vitest en Juntada", 0]],
  },
];
