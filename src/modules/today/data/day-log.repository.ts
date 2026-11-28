import type { DayLog } from "../domain/day-log";

export interface DayLogRepository {
  /** Devuelve el registro del día, creándolo vacío si no existe. */
  getOrCreate(date: string): Promise<DayLog>;
  between(from: string, to: string): Promise<DayLog[]>;
  save(log: DayLog): Promise<DayLog>;
}
