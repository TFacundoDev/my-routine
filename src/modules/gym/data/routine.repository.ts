import type { DayPlan } from "../domain/plan";

export interface RoutineRepository {
  /** La rutina de la semana. Vacía hasta que el usuario la arma o elige la de ejemplo. */
  days(): Promise<DayPlan[]>;
  save(days: DayPlan[]): Promise<DayPlan[]>;
  /** Reemplaza la rutina por la de ejemplo. El historial de series no se toca. */
  useExample(): Promise<DayPlan[]>;
}
