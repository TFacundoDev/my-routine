import { describe, expect, it } from "vitest";
import { changeExerciseName, exerciseOptions, moveDay, newExercise, nextPlanAfter, shortFocus, trainingDay } from "./plan";

describe("próximo día de la rutina", () => {
  const days = [trainingDay(0), trainingDay(2), trainingDay(4)];
  it("el siguiente después de hoy, y si no hay, vuelve al primero de la semana", () => {
    expect(nextPlanAfter(1, days)?.weekday).toBe(2);
    expect(nextPlanAfter(4, days)?.weekday).toBe(0);
    expect(nextPlanAfter(5, days)?.weekday).toBe(0);
    expect(nextPlanAfter(0, [])).toBeUndefined();
  });
});

describe("cambiar un ejercicio", () => {
  const bench = { ...newExercise("Press banca"), alternatives: ["Mancuernas", "Flexiones"] };

  it("ofrece los parecidos y el de la rutina, menos el que se hace ahora", () => {
    expect(exerciseOptions(bench, "Press banca")).toEqual(["Mancuernas", "Flexiones"]);
    expect(exerciseOptions(bench, "Mancuernas")).toEqual(["Press banca", "Flexiones"]);
  });

  it("elegir un parecido lo reemplaza sin perder el de la rutina; volver o escribir otro saca el reemplazo", () => {
    expect(changeExerciseName(bench, "Mancuernas", "Press banca")).toEqual({ exercise: bench, replacement: "Mancuernas" });
    expect(changeExerciseName(bench, "Press banca", "Mancuernas")).toEqual({ exercise: bench, replacement: null });
    expect(changeExerciseName(bench, "Press de Facu", "Mancuernas")).toMatchObject({ exercise: { key: bench.key, name: "Press de Facu", alternatives: [] }, replacement: null });
    // Un reemplazo viejo que ya no está entre los parecidos no se pierde al cambiar solo las series.
    expect(changeExerciseName(bench, "Otro viejo", "Otro viejo")).toEqual({ exercise: bench, replacement: "Otro viejo" });
  });
});

describe("pasar un entrenamiento a otro día", () => {
  const plan = (weekday: number, focus: string) => ({ ...trainingDay(weekday), focus, exercises: [newExercise(focus)] });
  const days = [plan(0, "Pecho"), plan(2, "Piernas")];
  const summary = (list: typeof days) => list.map((d) => [d.weekday, d.name, d.focus, d.exercises[0]?.name]);

  it("a un día libre: el de antes queda libre", () => {
    expect(summary(moveDay(days, 0, 3))).toEqual([
      [2, trainingDay(2).name, "Piernas", "Piernas"],
      [3, trainingDay(3).name, "Pecho", "Pecho"],
    ]);
  });

  it("a un día con entrenamiento: cambian de lugar, y moverlo de vuelta lo deja como estaba", () => {
    const swapped = moveDay(days, 0, 2);
    expect(summary(swapped)).toEqual([
      [0, trainingDay(0).name, "Piernas", "Piernas"],
      [2, trainingDay(2).name, "Pecho", "Pecho"],
    ]);
    expect(moveDay(swapped, 2, 0)).toEqual(days);
  });
});

describe("qué se entrena", () => {
  it("en corto, y nada si el día no tiene nombre propio", () => {
    expect(shortFocus({ focus: "Empuje: pecho y tríceps" })).toBe("Pecho y tríceps");
    expect(shortFocus({ focus: "Espalda y bíceps" })).toBe("Espalda y bíceps");
    expect(shortFocus(trainingDay(0))).toBeNull();
  });
});
