import { createEntity, touch } from "@/shared/domain/entity";
import { LocalTable } from "@/shared/infrastructure/local-table";
import { bodyWeightSchema, type BodyWeight } from "../domain/progress";
import type { BodyWeightRepository } from "./body-weight.repository";

export class LocalBodyWeightRepository implements BodyWeightRepository {
  private readonly table = new LocalTable<BodyWeight>("bodyWeights", bodyWeightSchema);

  between(fromWeek: string, toWeek: string): Promise<BodyWeight[]> {
    return this.table.between("weekStart", fromWeek, toWeek);
  }

  async latest(): Promise<BodyWeight | null> {
    const all = await this.table.all();
    return all.sort((a, b) => b.weekStart.localeCompare(a.weekStart))[0] ?? null;
  }

  async save(weekStart: string, kg: number): Promise<BodyWeight> {
    const existing = (await this.table.where("weekStart", weekStart))[0];
    return this.table.put(existing ? touch(existing, { kg }) : createEntity<BodyWeight>({ weekStart, kg }));
  }
}
