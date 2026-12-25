import { describe, expect, it } from "vitest";
import { nextPlanAfter, trainingDay } from "./plan";

describe("próximo día de la rutina", () => {
  const days = [trainingDay(0), trainingDay(2), trainingDay(4)];
  it("el siguiente después de hoy, y si no hay, vuelve al primero de la semana", () => {
    expect(nextPlanAfter(1, days)?.weekday).toBe(2);
    expect(nextPlanAfter(4, days)?.weekday).toBe(0);
    expect(nextPlanAfter(5, days)?.weekday).toBe(0);
    expect(nextPlanAfter(0, [])).toBeUndefined();
  });
});
