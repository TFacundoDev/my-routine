import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";

export const extraBlockSchema = z.object({
  id: z.string().min(1),
  time: z.string().regex(/^\d{1,2}:\d{2}$/),
  title: z.string().min(1),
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
  extraBlocks: z.array(extraBlockSchema),
  sleepOk: z.boolean().nullable(),
  energy: z.number().int().min(1).max(5).nullable(),
  closedAt: z.iso.datetime().nullable(),
  summary: daySummarySchema.nullable(),
});
export type DayLog = z.infer<typeof dayLogSchema>;
