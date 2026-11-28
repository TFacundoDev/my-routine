import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";
import type { ExerciseDef } from "./plan";

/** Una serie registrada. `setIndex` empieza en 1. */
export const setLogSchema = baseEntitySchema.extend({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  exerciseKey: z.string().min(1),
  setIndex: z.number().int().min(1),
  kg: z.number().min(0).nullable(),
  reps: z.number().int().min(0).nullable(),
  done: z.boolean(),
  /** Nombre del ejercicio de reemplazo, si se hizo otro. */
  performedAs: z.string().nullable(),
});
export type SetLog = z.infer<typeof setLogSchema>;

/** Reemplazo elegido para un ejercicio (se recuerda para las próximas veces). */
export const exerciseSwapSchema = baseEntitySchema.extend({
  exerciseKey: z.string().min(1),
  replacement: z.string().min(1),
});
export type ExerciseSwap = z.infer<typeof exerciseSwapSchema>;

export interface WeightSuggestion {
  kg: number;
  increase: boolean;
}

/**
 * Regla de progresión doble: si en la última sesión todas las series llegaron
 * al tope del rango, sube el peso; si no, se repite.
 */
export function suggestWeight(exercise: ExerciseDef, lastSession: SetLog[]): WeightSuggestion | null {
  const sets = lastSession.filter((s) => s.done && s.kg !== null).sort((a, b) => a.setIndex - b.setIndex);
  if (sets.length === 0) return null;
  const kg = Math.max(...sets.map((s) => s.kg ?? 0));
  const reachedTop = sets.length >= exercise.sets && sets.every((s) => (s.reps ?? 0) >= exercise.max);
  if (reachedTop && exercise.increment > 0) return { kg: kg + exercise.increment, increase: true };
  return { kg, increase: false };
}

export function isExerciseComplete(exercise: ExerciseDef, sets: SetLog[]): boolean {
  const done = new Set(sets.filter((s) => s.exerciseKey === exercise.key && s.done).map((s) => s.setIndex));
  for (let i = 1; i <= exercise.sets; i++) if (!done.has(i)) return false;
  return true;
}

/** Una serie tildada sin kg ni reps (marcada desde la lista) no sirve de referencia. */
export function hasSetData(set: Pick<SetLog, "kg" | "reps">): boolean {
  return set.kg !== null || set.reps !== null;
}

export function describeLastSession(lastSession: SetLog[], unit: string): string | null {
  const sets = lastSession.filter((s) => s.done && hasSetData(s)).sort((a, b) => a.setIndex - b.setIndex);
  if (sets.length === 0) return null;
  const kg = sets.find((s) => s.kg !== null)?.kg;
  const reps = sets.map((s) => s.reps ?? 0).join(", ");
  return kg !== undefined && kg !== null ? `${formatKg(kg)} kg × ${reps}` : `${reps} ${unit}`;
}

export function formatKg(kg: number): string {
  return Number.isInteger(kg) ? String(kg) : kg.toFixed(1).replace(".", ",");
}
