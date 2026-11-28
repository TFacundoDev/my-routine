import type { BodyWeight } from "../domain/progress";

export interface BodyWeightRepository {
  between(fromWeek: string, toWeek: string): Promise<BodyWeight[]>;
  save(weekStart: string, kg: number): Promise<BodyWeight>;
}
