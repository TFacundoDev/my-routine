import type { DayPlan } from "../domain/plan";

export interface RoutineRepository {
  /** La rutina de la semana: la editada si existe, si no la original. */
  days(): Promise<DayPlan[]>;
  save(days: DayPlan[]): Promise<DayPlan[]>;
  /** Vuelve a la rutina original. El historial de series no se toca. */
  reset(): Promise<DayPlan[]>;
}
