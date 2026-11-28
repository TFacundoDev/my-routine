import type { ExerciseSwap, SetLog } from "../domain/workout";

export interface WorkoutRepository {
  setsByDate(date: string): Promise<SetLog[]>;
  setsBetween(from: string, to: string): Promise<SetLog[]>;
  /** Series de la sesión más reciente de ese ejercicio antes de `beforeDate`. */
  lastSession(exerciseKey: string, beforeDate: string): Promise<SetLog[]>;
  saveSet(set: SetLog): Promise<SetLog>;
  swaps(): Promise<ExerciseSwap[]>;
  setSwap(exerciseKey: string, replacement: string | null): Promise<void>;
}
