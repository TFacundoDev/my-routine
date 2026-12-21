import { describe, expect, it } from "vitest";
import { keyLifts, nextPlanAfter, trainingDay, WEEK_PLAN } from "./plan";

describe("ejercicios del gráfico de fuerza", () => {
  it("toma el primero de cada día de tu rutina, sin repetir y hasta tres", () => {
    const lifts = keyLifts(WEEK_PLAN);
    expect(lifts.length).toBeLessThanOrEqual(3);
    expect(lifts[0]).toEqual({ key: WEEK_PLAN[0]!.exercises[0]!.key, label: WEEK_PLAN[0]!.exercises[0]!.name });
    expect(new Set(lifts.map((l) => l.key)).size).toBe(lifts.length);
  });
  it("sin rutina no hay ejercicios", () => {
    expect(keyLifts([])).toEqual([]);
    expect(keyLifts([{ exercises: [] }])).toEqual([]);
  });
});

describe("próximo día de la rutina", () => {
  const days = [trainingDay(0), trainingDay(2), trainingDay(4)];
  it("el siguiente después de hoy, y si no hay, vuelve al primero de la semana", () => {
    expect(nextPlanAfter(1, days)?.weekday).toBe(2);
    expect(nextPlanAfter(4, days)?.weekday).toBe(0);
    expect(nextPlanAfter(5, days)?.weekday).toBe(0);
    expect(nextPlanAfter(0, [])).toBeUndefined();
  });
});
