import { describe, expect, it } from "vitest";
import { describeStrength, formatNumber, monthGrid, monthLabel, shiftMonth, weekHighlight, weightStatus, type WeekStats } from "./progress";

const empty: WeekStats = { completeDays: 0, partialDays: 0, gymDays: 0, englishMinutes: 0, newWords: 0, learnedItems: 0, proteinAverage: null, runKm: 0 };

describe("resumen semanal", () => {
  it("una semana sin datos no reprocha", () => {
    expect(weekHighlight(empty)).toBe("Semana tranquila por ahora. Cada semana arranca de cero.");
    expect(weekHighlight(empty, false)).toBe("Fue una semana tranquila.");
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

describe("fuerza", () => {
  it("dice cuánto subió en las semanas mostradas", () => {
    expect(describeStrength([40, null, 42.5, 45])).toEqual({ text: "+5 kg en 4 semanas", tone: "up" });
    expect(describeStrength([null, null, null, 40]).text).toBe("Primera semana registrada");
    expect(describeStrength([null, null, null, null]).tone).toBe("none");
  });
});

describe("peso corporal", () => {
  it("compara con la semana anterior según la meta", () => {
    expect(weightStatus([null, null, 71, 71.3]).title).toBe("Vas bien: +0,3 kg esta semana");
    expect(weightStatus([null, null, 71, 71]).title).toBe("Igual que la semana pasada");
    expect(weightStatus([null, null, 71, 70.5]).title).toBe("Bajaste 0,5 kg");
    expect(weightStatus([null, null, 71, 72]).tone).toBe("warn");
    expect(weightStatus([null, null, null, 71]).title).toBe("Registraste 71 kg");
    expect(weightStatus([71, null, null, null]).title).toBe("Anotá tu peso de esta semana");
  });

  it("lee el cambio según tu objetivo", () => {
    expect(weightStatus([null, null, 80, 79.5], "lose").tone).toBe("good");
    expect(weightStatus([null, null, 80, 79.5], "gain").tone).toBe("warn");
    expect(weightStatus([null, null, 80, 80.2], "maintain").tone).toBe("good");
    expect(weightStatus([null, null, 80, 81], "maintain").title).toBe("Subiste 1 kg");
  });
});

describe("calendario", () => {
  it("diciembre 2026 arranca martes y termina jueves: huecos al principio y al final", () => {
    const grid = monthGrid("2026-12-01");
    expect(grid[0]).toEqual([null, "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]);
    expect(grid.at(-1)).toEqual(["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", null, null, null]);
    expect(grid.flat().filter(Boolean)).toHaveLength(31);
  });

  it("cambia de mes y de año", () => {
    expect(shiftMonth("2026-12-01", 1)).toBe("2027-01-01");
    expect(shiftMonth("2027-01-01", -1)).toBe("2026-12-01");
    expect(monthLabel("2027-02-01")).toBe("febrero 2027");
  });
});
