import { beforeEach, describe, expect, it } from "vitest";
import { AppDatabase, setDbForTesting } from "@/shared/infrastructure/db";
import { LocalDayLogRepository } from "./local-day-log.repository";

describe("registro del día (local)", () => {
  beforeEach(() => setDbForTesting(new AppDatabase(`test-${crypto.randomUUID()}`)));

  it("dos cambios simultáneos no se pisan", async () => {
    const repo = new LocalDayLogRepository();
    await Promise.all([
      repo.update("2026-11-30", (l) => ({ ...l, doneBlockIds: [...l.doneBlockIds, "desayuno"] })),
      repo.update("2026-11-30", (l) => ({ ...l, summary: { done: 1, total: 9, ranKm: 0 } })),
      repo.update("2026-11-30", (l) => ({ ...l, runKm: 3 })),
    ]);
    const log = await repo.getOrCreate("2026-11-30");
    expect(log.doneBlockIds).toEqual(["desayuno"]);
    expect(log.summary?.total).toBe(9);
    expect(log.runKm).toBe(3);
  });

  it("crea el día una sola vez aunque se pida en paralelo", async () => {
    const repo = new LocalDayLogRepository();
    const [a, b] = await Promise.all([repo.getOrCreate("2026-12-01"), repo.getOrCreate("2026-12-01")]);
    expect(a.id).toBe(b.id);
  });

  it("al cambiar el día, cada campo guarda cuándo cambió (para no pisarse entre dispositivos)", async () => {
    const repo = new LocalDayLogRepository();
    const created = await repo.getOrCreate("2026-12-21");
    const updated = await repo.update("2026-12-21", (l) => ({ ...l, doneBlockIds: ["b1"] }));
    expect(updated.fieldsUpdatedAt?.doneBlockIds).toBe(updated.updatedAt);
    expect(updated.fieldsUpdatedAt?.extraBlocks).toBe(created.updatedAt);
  });
});
