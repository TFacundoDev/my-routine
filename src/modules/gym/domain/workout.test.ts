import { describe, expect, it } from "vitest";
import { createEntity } from "@/shared/domain/entity";
import { editExercise, findExercise, newExercise, WEEK_PLAN } from "./plan";
import { describeLastSession, isExerciseComplete, suggestWeight, type SetLog } from "./workout";

const bench = findExercise("mon-bench", WEEK_PLAN)!;

const set = (setIndex: number, kg: number | null, reps: number | null, done = true): SetLog =>
  createEntity<SetLog>({ date: "2026-11-23", exerciseKey: bench.key, setIndex, kg, reps, done, performedAs: null });

describe("sugerencia de peso", () => {
  it("sin registros previos no sugiere nada", () => {
    expect(suggestWeight(bench, [])).toBeNull();
  });

  it("sube el peso si todas las series llegaron al tope del rango", () => {
    const last = [set(1, 40, 8), set(2, 40, 8), set(3, 40, 8), set(4, 40, 8)];
    expect(suggestWeight(bench, last)).toEqual({ kg: 42.5, increase: true });
  });

  it("repite el peso si alguna serie quedó corta", () => {
    const last = [set(1, 40, 8), set(2, 40, 8), set(3, 40, 7), set(4, 40, 6)];
    expect(suggestWeight(bench, last)).toEqual({ kg: 40, increase: false });
  });

  it("no sube si no se hicieron todas las series", () => {
    const last = [set(1, 40, 8), set(2, 40, 8)];
    expect(suggestWeight(bench, last)?.increase).toBe(false);
  });
});

describe("ejercicio completo", () => {
  it("requiere todas las series marcadas", () => {
    expect(isExerciseComplete(bench, [set(1, 40, 8), set(2, 40, 8), set(3, 40, 8)])).toBe(false);
    expect(isExerciseComplete(bench, [set(1, 40, 8), set(2, 40, 8), set(3, 40, 8), set(4, 40, 8)])).toBe(true);
  });
});

describe("resumen de la última sesión", () => {
  it("muestra kilos y repeticiones", () => {
    expect(describeLastSession([set(1, 40, 8), set(2, 40, 7)], "reps")).toBe("40 kg × 8, 7");
    expect(describeLastSession([set(1, 42.5, 6)], "reps")).toBe("42,5 kg × 6");
  });
});

describe("editar la rutina", () => {
  it("cambiar el nombre mantiene la clave (y el historial) y borra las alternativas", () => {
    const renamed = editExercise(bench, { name: "Press banca en Smith" });
    expect(renamed.key).toBe(bench.key);
    expect(renamed.alternatives).toEqual([]);
  });

  it("las repeticiones mínimas nunca superan a las máximas y las series van de 1 a 10", () => {
    expect(editExercise(bench, { min: 12 })).toMatchObject({ min: 12, max: 12 });
    expect(editExercise(bench, { max: 4 })).toMatchObject({ min: 4, max: 4 });
    expect(editExercise(bench, { sets: 0 }).sets).toBe(1);
    expect(editExercise(bench, { sets: 15 }).sets).toBe(10);
  });

  it("un ejercicio nuevo tiene clave propia", () => {
    expect(newExercise().key).not.toBe(newExercise().key);
  });
});
