import { createEntity, softDelete, touch } from "@/shared/domain/entity";
import { LocalTable } from "@/shared/infrastructure/local-table";
import { ROUTINE_ID, routineSchema, WEEK_PLAN, type DayPlan, type Routine } from "../domain/plan";
import type { RoutineRepository } from "./routine.repository";

export class LocalRoutineRepository implements RoutineRepository {
  private readonly table = new LocalTable<Routine>("routines", routineSchema);

  async days(): Promise<DayPlan[]> {
    return (await this.table.get(ROUTINE_ID))?.days ?? WEEK_PLAN;
  }

  async save(days: DayPlan[]): Promise<DayPlan[]> {
    const existing = (await this.table.whereIncludingDeleted("id", ROUTINE_ID))[0];
    const next = existing ? { ...touch(existing, { days }), deletedAt: null } : { ...createEntity<Routine>({ days }), id: ROUTINE_ID };
    return (await this.table.put(next)).days;
  }

  async reset(): Promise<DayPlan[]> {
    const existing = await this.table.get(ROUTINE_ID);
    if (existing) await this.table.put(softDelete(existing));
    return WEEK_PLAN;
  }
}
