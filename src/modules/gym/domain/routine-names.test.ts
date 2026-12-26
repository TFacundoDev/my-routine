import { describe, expect, it } from "vitest";
import { bilingual } from "@/shared/i18n";
import { WEEK_PLAN } from "./plan";
import { OLDER, NAMES, routineName } from "./routine-names";

const inSpanish = bilingual(NAMES, OLDER, "es");

describe("nombres de la rutina", () => {
  it("lo guardado en español se lee en inglés, y al revés", () => {
    expect(routineName("Press banca con barra")).toBe("Barbell bench press");
    expect(routineName("Pecho y tríceps")).toBe("Chest & triceps");
    expect(inSpanish("Barbell bench press")).toBe("Press banca con barra");
  });

  it("también los nombres que la app usaba antes", () => {
    expect(routineName("Rumano con mancuernas")).toBe("Dumbbell Romanian deadlift");
    expect(inSpanish("Rumano con mancuernas")).toBe("Peso muerto rumano con mancuernas");
  });

  it("lo que escribiste vos queda igual en los dos idiomas", () => {
    expect(routineName("Press de Facu")).toBe("Press de Facu");
    expect(inSpanish("Press de Facu")).toBe("Press de Facu");
  });

  it("ir y volver de idioma no cambia la rutina de ejemplo", () => {
    const names = WEEK_PLAN.flatMap((d) => [d.name, d.focus, d.label, ...d.exercises.flatMap((e) => [e.name, ...e.alternatives])]);
    expect(names.map(inSpanish).map(routineName)).toEqual(names);
  });

  it("no hay dos ejercicios con el mismo nombre en español", () => {
    const spanish = Object.values(NAMES);
    expect(new Set(spanish).size).toBe(spanish.length);
  });
});
