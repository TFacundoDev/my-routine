import { z } from "zod";
import { blockKindSchema, mealSlotSchema } from "@/modules/settings";
import { baseEntitySchema } from "@/shared/domain/entity";

export const extraBlockSchema = z.object({
  id: z.string().min(1),
  time: z.string().regex(/^\d{1,2}:\d{2}$/),
  end: z
    .string()
    .regex(/^\d{1,2}:\d{2}$/)
    .optional(),
  title: z.string().min(1),
  /** Id del bloque del horario que este reemplaza solo ese día (el reemplazado queda sin contar). */
  replaces: z.string().min(1).optional(),
  /** Acción del bloque (comida, gym, inglés…); sin acción es un recordatorio común. */
  kind: blockKindSchema.optional(),
  meal: mealSlotSchema.optional(),
});
export type ExtraBlock = z.infer<typeof extraBlockSchema>;

/** Resumen guardado del día: Progreso lo lee sin tener que recalcular cada día. */
export const daySummarySchema = z.object({
  done: z.number().int().min(0),
  total: z.number().int().min(0),
  ranKm: z.number().min(0),
});
export type DaySummary = z.infer<typeof daySummarySchema>;

export const dayLogSchema = baseEntitySchema.extend({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  doneBlockIds: z.array(z.string()),
  /** Bloques del horario que hoy no se hacen: no cuentan en el total. */
  skippedBlockIds: z.array(z.string()).default([]),
  /** Kilómetros que se anotaron al marcar "Correr" (null si no se corrió). */
  runKm: z.number().min(0).nullable().default(null),
  extraBlocks: z.array(extraBlockSchema),
  summary: daySummarySchema.nullable(),
  /** Cuándo cambió cada campo: sirve para combinar cambios de varios dispositivos sin pisarse. */
  fieldsUpdatedAt: z.record(z.string(), z.iso.datetime()).optional(),
});
export type DayLog = z.infer<typeof dayLogSchema>;
