import { describe, expect, it } from "vitest";
import { defaultSettings } from "./defaults";
import { blocksForDate, settingsSchema } from "./settings";
import { goalsFor, starterDay, withStarterDay } from "./starter-day";

const picks = [
  { key: "dinner", time: "21:00" },
  { key: "gym", time: "7:30" },
];

describe("el primer día de una cuenta nueva", () => {
  it("arma los bloques elegidos, ordenados por hora", () => {
    expect(starterDay(picks)).toEqual([
      { id: "s-gym", time: "7:30", title: "Gym", kind: "gym" },
      { id: "s-dinner", time: "21:00", title: "Dinner", kind: "meal", meal: "dinner" },
    ]);
  });

  it("queda en la etapa en uso y, si se quiere, también el fin de semana", () => {
    const both = settingsSchema.parse(withStarterDay(defaultSettings(), picks, true));
    expect(blocksForDate("2026-12-21", both)).toHaveLength(2);
    expect(blocksForDate("2026-12-27", both)).toHaveLength(2);
    expect(blocksForDate("2026-12-27", withStarterDay(defaultSettings(), picks, false))).toEqual([]);
  });

  it("solo pregunta por las metas de lo que se eligió, sin repetir", () => {
    expect(goalsFor(starterDay([...picks, { key: "lunch", time: "13:00" }]))).toEqual(["restSeconds", "proteinGrams"]);
    expect(goalsFor(starterDay([{ key: "learning", time: "10:00" }]))).toEqual([]);
  });

  it("los nombres que puso la app siguen al idioma; los tuyos no", () => {
    const settings = withStarterDay(defaultSettings(), picks, false);
    const saved = {
      ...settings,
      stages: settings.stages.map((s) => ({
        ...s,
        name: "Mi horario",
        blocks: [...s.blocks.map((b) => (b.id === "s-dinner" ? { ...b, title: "Cena" } : b)), { id: "mio", time: "22:00", title: "Cena", kind: "generic" }],
      })),
    };
    const [stage] = settingsSchema.parse(saved).stages;
    expect(stage?.name).toBe("My schedule");
    expect(stage?.blocks.map((b) => b.title)).toEqual(["Gym", "Dinner", "Cena"]);
  });
});
