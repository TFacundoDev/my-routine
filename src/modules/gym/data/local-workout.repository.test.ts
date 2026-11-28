import { beforeEach, describe, expect, it } from "vitest";
import { createEntity } from "@/shared/domain/entity";
import { AppDatabase, setDbForTesting } from "@/shared/infrastructure/db";
import type { SetLog } from "../domain/workout";
import { LocalWorkoutRepository } from "./local-workout.repository";

const set = (date: string, kg: number, performedAs: string | null) =>
  createEntity<SetLog>({ date, exerciseKey: "bench", setIndex: 1, kg, reps: 10, done: true, performedAs });

describe("entrenamiento (local)", () => {
  beforeEach(() => setDbForTesting(new AppDatabase(`test-${crypto.randomUUID()}`)));

  it("cada reemplazo tiene su propia última sesión", async () => {
    const repo = new LocalWorkoutRepository();
    await repo.saveSet(set("2026-11-23", 40, null));
    await repo.saveSet(set("2026-11-25", 16, "Press con mancuernas"));

    expect((await repo.lastSession("bench", "2026-11-30", null))[0]?.kg).toBe(40);
    expect((await repo.lastSession("bench", "2026-11-30", "Press con mancuernas"))[0]?.kg).toBe(16);
    expect(await repo.lastSession("bench", "2026-11-30", "Flexiones")).toEqual([]);
  });

  it("una sesión marcada sin datos no tapa la última con kg y reps", async () => {
    const repo = new LocalWorkoutRepository();
    await repo.saveSet(set("2026-11-23", 40, null));
    await repo.saveSet(createEntity<SetLog>({ date: "2026-11-25", exerciseKey: "bench", setIndex: 1, kg: null, reps: null, done: true, performedAs: null }));
    expect((await repo.lastSession("bench", "2026-11-30", null))[0]?.date).toBe("2026-11-23");
  });
});
