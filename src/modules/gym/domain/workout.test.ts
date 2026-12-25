import { describe, expect, it } from "vitest";
import { createEntity } from "@/shared/domain/entity";
import { editExercise, findExercise, newExercise, WEEK_PLAN, type ExerciseDef } from "./plan";
import { doneSets, isExerciseComplete, lastSessionKg, suggestWeight, trainingVolume, type SetLog } from "./workout";

// Ejercicio propio de los tests (no depende de la rutina de ejemplo): 4 series de 6 a 8, sube de a 2,5 kg.
const bench: ExerciseDef = { key: "bench", name: "Press banca con barra", sets: 4, min: 6, max: 8, measure: "reps", increment: 2.5, alternatives: ["Press banca con mancuernas"] };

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

describe("avance del entrenamiento", () => {
  it("cuenta las series hechas y los kilos movidos", () => {
    const sets = [set(1, 40, 8), set(2, 40, 7), { ...set(3, 40, 8), done: false }];
    expect(doneSets(bench, sets)).toBe(2);
    expect(trainingVolume(sets)).toBe(40 * 15);
  });

  it("de la última sesión toma el peso más alto, si hubo", () => {
    expect(lastSessionKg([set(1, 40, 8), set(2, 42.5, 6)])).toBe(42.5);
    expect(lastSessionKg([])).toBeNull();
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

describe("rutina de ejemplo", () => {
  it("conserva las claves de los ejercicios del gráfico de fuerza", () => {
    for (const key of ["mon-bench", "wed-db-press", "tue-barbell-row"]) expect(findExercise(key, WEEK_PLAN)).toBeDefined();
  });
});
