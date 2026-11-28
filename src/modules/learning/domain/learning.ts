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
