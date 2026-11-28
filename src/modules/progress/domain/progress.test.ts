import { describe, expect, it } from "vitest";
import { formatNumber, weekHighlight, type WeekStats } from "./progress";

const empty: WeekStats = { completeDays: 0, partialDays: 0, gymDays: 0, englishMinutes: 0, newWords: 0, learnedItems: 0, proteinAverage: null, runKm: 0 };

describe("resumen semanal", () => {
  it("una semana sin datos no reprocha", () => {
    expect(weekHighlight(empty)).toBe("Semana tranquila. Cada semana arranca de cero.");
  });

  it("destaca lo que sí se hizo", () => {
    expect(weekHighlight({ ...empty, completeDays: 3, partialDays: 2, gymDays: 4, englishMinutes: 210 })).toBe(
      "Esta semana completaste tu plan 3 días, avanzaste 2 días más, entrenaste 4 veces y sumaste 210 min de inglés.",
    );
  });

  it("formatea números con coma decimal", () => {
    expect(formatNumber(71.5)).toBe("71,5");
    expect(formatNumber(2)).toBe("2");
  });
});
