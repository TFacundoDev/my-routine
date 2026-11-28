import { beforeEach, describe, expect, it } from "vitest";
import { AppDatabase, setDbForTesting } from "@/shared/infrastructure/db";
import { LocalDayLogRepository } from "./local-day-log.repository";

describe("registro del día (local)", () => {
  beforeEach(() => setDbForTesting(new AppDatabase(`test-${crypto.randomUUID()}`)));

  it("dos cambios simultáneos no se pisan", async () => {
    const repo = new LocalDayLogRepository();
    await Promise.all([
      repo.update("2026-11-30", (l) => ({ ...l, doneBlockIds: [...l.doneBlockIds, "desayuno"] })),
      repo.update("2026-11-30", (l) => ({ ...l, summary: { done: 1, total: 9, light: false, ranKm: 0 } })),
      repo.update("2026-11-30", (l) => ({ ...l, energy: 4 })),
    ]);
    const log = await repo.getOrCreate("2026-11-30");
    expect(log.doneBlockIds).toEqual(["desayuno"]);
    expect(log.summary?.total).toBe(9);
    expect(log.energy).toBe(4);
  });

  it("crea el día una sola vez aunque se pida en paralelo", async () => {
    const repo = new LocalDayLogRepository();
    const [a, b] = await Promise.all([repo.getOrCreate("2026-12-01"), repo.getOrCreate("2026-12-01")]);
    expect(a.id).toBe(b.id);
  });
});
