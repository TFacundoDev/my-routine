import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";

export const bodyWeightSchema = baseEntitySchema.extend({
  /** Lunes de la semana a la que corresponde el pesaje. */
  weekStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  kg: z.number().min(30).max(250),
});
export type BodyWeight = z.infer<typeof bodyWeightSchema>;

export interface WeekStats {
  completeDays: number;
  partialDays: number;
  gymDays: number;
  englishMinutes: number;
  newWords: number;
  learnedItems: number;
  proteinAverage: number | null;
  runKm: number;
}

/**
 * Una sola línea que destaca algo real de la semana. Nunca reprocha:
 * si no hubo mucho, lo dice con naturalidad.
 */
export function weekHighlight(s: WeekStats): string {
  const parts: string[] = [];
  if (s.completeDays > 0) parts.push(`completaste tu plan ${s.completeDays} ${s.completeDays === 1 ? "día" : "días"}`);
  if (s.partialDays > 0) parts.push(`avanzaste ${s.partialDays} ${s.partialDays === 1 ? "día más" : "días más"}`);
  if (s.gymDays > 0) parts.push(`entrenaste ${s.gymDays} ${s.gymDays === 1 ? "vez" : "veces"}`);
  if (s.englishMinutes > 0) parts.push(`sumaste ${s.englishMinutes} min de inglés`);
  if (s.learnedItems > 0) parts.push(`aprendiste ${s.learnedItems} ${s.learnedItems === 1 ? "punto" : "puntos"} de programación`);
  if (parts.length === 0) return "Semana tranquila. Cada semana arranca de cero.";
  const text = parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(", ")} y ${parts.at(-1)}`;
  return `Esta semana ${text}.`;
}

export function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1).replace(".", ",");
}
