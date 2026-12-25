import { describe, expect, it } from "vitest";
import { nameInSpanish } from "./english-names";
import { WEEK_PLAN } from "./plan";

describe("rutinas guardadas en inglés", () => {
  it("los nombres que ponía la app se leen en español", () => {
    expect(nameInSpanish("Barbell bench press")).toBe("Press banca con barra");
    expect(nameInSpanish("Chest & triceps")).toBe("Pecho y tríceps");
  });

  it("lo que escribiste vos queda igual", () => {
    expect(nameInSpanish("Press de Facu")).toBe("Press de Facu");
  });

  it("la rutina de ejemplo ya está en español y no cambia al leerla", () => {
    const names = WEEK_PLAN.flatMap((d) => [d.name, d.focus, d.label, ...d.exercises.flatMap((e) => [e.name, ...e.alternatives])]);
    expect(names.map(nameInSpanish)).toEqual(names);
  });
});
