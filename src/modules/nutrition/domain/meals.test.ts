import { describe, expect, it } from "vitest";
import { currentMeal, MEALS, proteinForDay, visibleOptions } from "./meals";

describe("comidas", () => {
  it("suma la proteína de lo elegido más almuerzo y cena", () => {
    expect(proteinForDay([])).toBe(70);
    expect(proteinForDay([{ optionKey: "b-eggs" }, { optionKey: "s-sandwich" }, { optionKey: null }])).toBe(125);
  });

  it("oculta las opciones con alimentos que no comés", () => {
    const breakfast = MEALS[0]!;
    const visible = visibleOptions(breakfast, ["eggs"]);
    expect(visible.map((o) => o.key)).not.toContain("b-eggs");
    expect(visible.length).toBe(breakfast.options.length - 1);
  });

  it("elige la comida según la hora", () => {
    expect(currentMeal(7 * 60)).toBe("breakfast");
    expect(currentMeal(15 * 60)).toBe("snack");
    expect(currentMeal(22 * 60)).toBe("dessert");
  });
});
