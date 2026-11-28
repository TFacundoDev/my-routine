import type { ExerciseSwap, SetLog } from "../domain/workout";

export interface WorkoutRepository {
  setsByDate(date: string): Promise<SetLog[]>;
  setsBetween(from: string, to: string): Promise<SetLog[]>;
  /**
   * Series de la sesión más reciente antes de `beforeDate`, hechas como `performedAs`
   * (null = el ejercicio original). Así cada reemplazo tiene su propia progresión.
   */
  lastSession(exerciseKey: string, beforeDate: string, performedAs: string | null): Promise<SetLog[]>;
  saveSet(set: SetLog): Promise<SetLog>;
  swaps(): Promise<ExerciseSwap[]>;
  setSwap(exerciseKey: string, replacement: string | null): Promise<void>;
}
