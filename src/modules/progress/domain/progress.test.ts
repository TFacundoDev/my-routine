import { describe, expect, it } from "vitest";
import { describeStrength, formatNumber, monthGrid, monthLabel, shiftMonth, weightStatus } from "./progress";

describe("fuerza", () => {
  it("dice cuánto subió en las semanas mostradas", () => {
    expect(describeStrength([40, null, 42.5, 45])).toEqual({ text: "+5 kg in 4 weeks", tone: "up" });
    expect(describeStrength([null, null, null, 40]).text).toBe("First week logged");
    expect(describeStrength([null, null, null, null]).tone).toBe("none");
  });
});

describe("números", () => {
  it("usa punto decimal y saca los decimales que sobran", () => {
    expect(formatNumber(71.5)).toBe("71.5");
    expect(formatNumber(71)).toBe("71");
  });
});

describe("peso corporal", () => {
  it("compara con la semana anterior según la meta", () => {
    expect(weightStatus([null, null, 71, 71.3]).title).toBe("On track: +0.3 kg this week");
    expect(weightStatus([null, null, 71, 71]).title).toBe("Same as last week");
    expect(weightStatus([null, null, 71, 70.5]).title).toBe("Down 0.5 kg");
    expect(weightStatus([null, null, 71, 72]).tone).toBe("warn");
    expect(weightStatus([null, null, null, 71]).title).toBe("You logged 71 kg");
    expect(weightStatus([71, null, null, null]).title).toBe("Log your weight this week");
  });

  it("lee el cambio según tu objetivo", () => {
    expect(weightStatus([null, null, 80, 79.5], "lose").tone).toBe("good");
    expect(weightStatus([null, null, 80, 79.5], "gain").tone).toBe("warn");
    expect(weightStatus([null, null, 80, 80.2], "maintain").tone).toBe("good");
    expect(weightStatus([null, null, 80, 81], "maintain").title).toBe("Up 1 kg");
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
    expect(monthLabel("2027-02-01")).toBe("February 2027");
  });
});
