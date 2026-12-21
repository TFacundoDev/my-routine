import { createEntity, touch } from "@/shared/domain/entity";
import { getDb } from "@/shared/infrastructure/db";
import { LocalTable } from "@/shared/infrastructure/local-table";
import { MERGE_FIELDS, stampFields } from "@/shared/sync";
import { dayLogSchema, type DayLog } from "../domain/day-log";
import type { DayLogRepository } from "./day-log.repository";

// Cada campo guarda cuándo cambió, para combinar cambios de la compu y el celular sin pisarse.
const FIELDS = MERGE_FIELDS.dayLogs ?? [];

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
          runKm: null,
          extraBlocks: [],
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

  async save(log: DayLog): Promise<DayLog> {
    const before = (await this.table.where("date", log.date)).find((l) => l.id === log.id);
    return this.table.put(stampFields(before, touch(log, {}), FIELDS));
  }

  async update(date: string, updater: (log: DayLog) => DayLog): Promise<DayLog> {
    await this.getOrCreate(date);
    const db = getDb();
    return db.transaction("rw", db.dayLogs, async () => {
      const current = (await this.table.where("date", date))[0];
      if (!current) throw new Error(`No existe el registro del día ${date}`);
      return this.table.put(stampFields(current, touch(updater(current), {}), FIELDS));
    });
  }
}
