import { createEntity, touch } from "@/shared/domain/entity";
import { getDb } from "@/shared/infrastructure/db";
import { LocalTable } from "@/shared/infrastructure/local-table";
import { dayLogSchema, type DayLog } from "../domain/day-log";
import type { DayLogRepository } from "./day-log.repository";

export class LocalDayLogRepository implements DayLogRepository {
  private readonly table = new LocalTable<DayLog>("dayLogs", dayLogSchema);

  async getOrCreate(date: string): Promise<DayLog> {
    const existing = (await this.table.where("date", date))[0];
    if (existing) return existing;
    try {
      return await this.table.put(
        createEntity<DayLog>({
          date,
          doneBlockIds: [],
          skippedBlockIds: [],
          extraBlocks: [],
          sleepOk: null,
          energy: null,
          closedAt: null,
          summary: null,
        }),
      );
    } catch (error) {
      // Dos lecturas simultáneas pueden intentar crear el mismo día: el índice único
      // de `date` rechaza la segunda, y en ese caso devolvemos el que ya se creó.
      const created = (await this.table.where("date", date))[0];
      if (created) return created;
      throw error;
    }
  }

  between(from: string, to: string): Promise<DayLog[]> {
    return this.table.between("date", from, to);
  }

  save(log: DayLog): Promise<DayLog> {
    return this.table.put(touch(log, {}));
  }

  async update(date: string, updater: (log: DayLog) => DayLog): Promise<DayLog> {
    await this.getOrCreate(date);
    const db = getDb();
    return db.transaction("rw", db.dayLogs, async () => {
      const current = (await this.table.where("date", date))[0];
      if (!current) throw new Error(`No existe el registro del día ${date}`);
      return this.table.put(touch(updater(current), {}));
    });
  }
}
