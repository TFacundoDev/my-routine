import { describe, expect, it } from "vitest";
import { createEntity } from "@/shared/domain/entity";
import { newExercise } from "./plan";
import { strengthSeries } from "./strength";
import type { SetLog } from "./workout";

const weeks = ["2026-12-07", "2026-12-14"];
const press = { ...newExercise("Press"), key: "press" };
const remo = { ...newExercise("Remo"), key: "remo" };
const set = (exerciseKey: string, date: string, kg: number, changes: Partial<SetLog> = {}) =>
  createEntity<SetLog>({ date, exerciseKey, setIndex: 1, kg, reps: 8, done: true, performedAs: null, ...changes });

describe("kilos por semana", () => {
  it("toma el máximo de cada semana y pone primero lo que más subió", () => {
    const sets = [set("press", "2026-12-07", 40), set("press", "2026-12-14", 41), set("remo", "2026-12-08", 30), set("remo", "2026-12-15", 35), set("remo", "2026-12-15", 32)];
    expect(strengthSeries([{ exercises: [press, remo] }], sets, weeks)).toEqual([
      { key: "remo", label: "Remo", values: [30, 35] },
      { key: "press", label: "Press", values: [40, 41] },
    ]);
  });

  it("no muestra lo que no se hizo, ni cuenta los reemplazos", () => {
    const sets = [set("press", "2026-12-14", 60, { performedAs: "Press en máquina" })];
    expect(strengthSeries([{ exercises: [press, remo] }], sets, weeks)).toEqual([]);
  });
});
