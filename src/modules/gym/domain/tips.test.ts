import { describe, expect, it } from "vitest";
import { WEEK_PLAN } from "./plan";
import { exerciseTips } from "./tips";

describe("consejos por ejercicio", () => {
  it("cada ejercicio de la rutina y sus alternativas tiene consejos específicos", () => {
    const names = WEEK_PLAN.flatMap((d) => d.exercises.flatMap((e) => [e.name, ...e.alternatives]));
    const generic = names.filter((n) => exerciseTips(n).muscles === null);
    expect(generic).toEqual([]);
  });

  it("reconoce el músculo aunque el nombre se parezca a otro ejercicio", () => {
    expect(exerciseTips("Tríceps con soga").muscles).toBe("Triceps.");
    expect(exerciseTips("Gemelos de pie").muscles).toBe("Calves.");
    expect(exerciseTips("Curl femoral sentado").muscles).toContain("Hamstrings");
    expect(exerciseTips("Plancha lateral").muscles).toContain("Core");
  });

  it("también reconoce un ejercicio escrito en inglés", () => {
    expect(exerciseTips("Skull crushers").muscles).toBe("Triceps.");
    expect(exerciseTips("Leg press calf raise").muscles).toBe("Calves.");
  });

  it("un ejercicio desconocido recibe consejos generales", () => {
    expect(exerciseTips("Burpees").muscles).toBeNull();
    expect(exerciseTips("Burpees").cues.length).toBeGreaterThan(0);
  });
});
