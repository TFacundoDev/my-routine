import { describe, expect, it } from "vitest";
import { bmi, bmiCategory, dailyTargets } from "./body";

const profile = { heightCm: 175, birthYear: 2005, sex: "male", activity: "moderate", goal: "gain" } as const;
const today = new Date(2026, 10, 28);

describe("cuerpo", () => {
  it("calcula el IMC y su categoría", () => {
    expect(bmi(71, 175)).toBe(23.2);
    expect(bmiCategory(23.2)).toBe("Normal");
    expect(bmiCategory(27)).toBe("Overweight");
  });

  it("estima calorías y proteína según actividad y objetivo", () => {
    // Reposo: 10·71 + 6,25·175 − 5·21 + 5 = 1703,75 → ×1,55 = 2641 → +300 = 2941.
    expect(dailyTargets(profile, 71, today)).toEqual({ restingCalories: 1700, dayCalories: 2640, calories: 2950, protein: 140 });
    expect(dailyTargets({ ...profile, goal: "maintain" }, 71, today).calories).toBe(2650);
    expect(dailyTargets({ ...profile, goal: "lose" }, 71, today).calories).toBe(2250);
  });

  it("nunca recomienda menos de lo que se gasta en reposo", () => {
    const low = dailyTargets({ ...profile, activity: "sedentary", goal: "lose", sex: "female" }, 45, today);
    expect(low.calories).toBeGreaterThanOrEqual(low.restingCalories);
  });
});
