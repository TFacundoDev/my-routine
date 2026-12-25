import { describe, expect, it } from "vitest";
import { WEEK_PLAN } from "./plan";
import { nameInEnglish } from "./legacy-names";

describe("rutinas guardadas en español", () => {
  it("los nombres que ponía la app se leen en inglés", () => {
    expect(nameInEnglish("Press banca con barra")).toBe("Barbell bench press");
    expect(nameInEnglish("Pecho y tríceps")).toBe("Chest & triceps");
  });

  it("lo que escribiste vos queda igual", () => {
    expect(nameInEnglish("Press de Facu")).toBe("Press de Facu");
  });

  it("la rutina de ejemplo ya está en inglés y no cambia al leerla", () => {
    const names = WEEK_PLAN.flatMap((d) => [d.name, d.focus, d.label, ...d.exercises.flatMap((e) => [e.name, ...e.alternatives])]);
    expect(names.map(nameInEnglish)).toEqual(names);
  });
});
