import { beforeEach, describe, expect, it } from "vitest";
import { AppDatabase, setDbForTesting } from "@/shared/infrastructure/db";
import { WEEK_PLAN } from "../domain/plan";
import { LocalRoutineRepository } from "./local-routine.repository";

describe("rutina (local)", () => {
  beforeEach(() => setDbForTesting(new AppDatabase(`test-${crypto.randomUUID()}`)));

  it("sin cambios devuelve la rutina original; guardada, la propia; y se puede restaurar", async () => {
    const repo = new LocalRoutineRepository();
    expect(await repo.days()).toEqual(WEEK_PLAN);

    const edited = WEEK_PLAN.map((d, i) => (i === 0 ? { ...d, focus: "Pecho" } : d));
    await repo.save(edited);
    expect((await repo.days())[0]?.focus).toBe("Pecho");

    await repo.reset();
    expect(await repo.days()).toEqual(WEEK_PLAN);

    await repo.save(edited);
    expect((await repo.days())[0]?.focus).toBe("Pecho");
  });
});
