import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";
import { LOCALE } from "@/shared/i18n";
import { routineName } from "./routine-names";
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
  performedAs: z.string().transform(routineName).nullable(),
});
export type SetLog = z.infer<typeof setLogSchema>;

/** Reemplazo elegido para un ejercicio (se recuerda para las próximas veces). */
export const exerciseSwapSchema = baseEntitySchema.extend({
  exerciseKey: z.string().min(1),
  replacement: z.string().min(1).transform(routineName),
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

/** Kilos de la última sesión (null si fue sin peso o no hay). */
export function lastSessionKg(lastSession: SetLog[]): number | null {
  const kgs = lastSession.filter((s) => s.done && s.kg !== null).map((s) => s.kg ?? 0);
  return kgs.length > 0 ? Math.max(...kgs) : null;
}

/** Cuántas series del ejercicio están hechas (sin pasarse de las que tiene). */
export function doneSets(exercise: ExerciseDef, sets: SetLog[]): number {
  return sets.filter((s) => s.exerciseKey === exercise.key && s.done && s.setIndex <= exercise.sets).length;
}

/** Kilos totales movidos: peso por repeticiones de todas las series hechas. */
export function trainingVolume(sets: SetLog[]): number {
  return sets.filter((s) => s.done).reduce((sum, s) => sum + (s.kg ?? 0) * (s.reps ?? 0), 0);
}

export function formatKg(kg: number): string {
  return (Math.round(kg * 100) / 100).toLocaleString(LOCALE, { useGrouping: false });
}
