import { describe, expect, it } from "vitest";
import { choiceName, currentMeal, mealInSchedule, findMeal, MEALS, proteinForDay, splitName, visibleOptions } from "./meals";

describe("comidas", () => {
  it("tiene las cinco comidas del día", () => {
    expect(MEALS.map((m) => m.meal)).toEqual(["breakfast", "lunch", "snack", "dinner", "dessert"]);
  });

  it("suma solo la proteína de lo que anotaste", () => {
    expect(proteinForDay([])).toBe(0);
    expect(proteinForDay([{ optionKey: "b-eggs" }, { optionKey: "l-chicken-rice" }, { optionKey: null }])).toBe(73);
  });

  it("oculta las opciones con alimentos que no comés", () => {
    const breakfast = findMeal("breakfast");
    const visible = visibleOptions(breakfast, ["eggs"]);
    expect(visible.some((o) => o.foods.includes("eggs"))).toBe(false);
    expect(visible.length).toBeGreaterThan(0);
  });

  it("elige la comida según la hora", () => {
    expect(currentMeal(7 * 60)).toBe("breakfast");
    expect(currentMeal(13 * 60)).toBe("lunch");
    expect(currentMeal(16 * 60)).toBe("snack");
    expect(currentMeal(20 * 60 + 30)).toBe("dinner");
    expect(currentMeal(22 * 60)).toBe("dessert");
  });

  it("las claves de opciones no se repiten", () => {
    const keys = MEALS.flatMap((m) => m.options.map((o) => o.key));
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe("lo que comiste", () => {
  it("algo escrito a mano suma la proteína que anotaste, o nada si no sabés", () => {
    const custom = { optionKey: null, customName: "Empanadas", customProtein: 20 };
    expect(proteinForDay([custom, { optionKey: "b-eggs" }])).toBe(53);
    expect(proteinForDay([{ ...custom, customProtein: null }])).toBe(0);
    expect(choiceName(custom)).toBe("Empanadas");
  });
});

describe("comida de ahora según tu horario", () => {
  const blocks = [
    { start: 8 * 60 + 30, end: 9 * 60, meal: "breakfast" as const },
    { start: 10 * 60, end: 12 * 60 },
    { start: 12 * 60 + 30, end: 14 * 60, meal: "lunch" as const },
  ];
  it("es la del bloque de comida en curso", () => {
    expect(mealInSchedule(blocks, 8 * 60 + 45)).toBe("breakfast");
    expect(mealInSchedule(blocks, 13 * 60)).toBe("lunch");
  });
  it("no hay ninguna entre comidas", () => {
    expect(mealInSchedule(blocks, 10 * 60 + 35)).toBeNull();
  });
  it("si tu horario no tiene comidas, no decide", () => {
    expect(mealInSchedule([{ start: 600, end: 700 }], 650)).toBeUndefined();
  });
});

describe("nombre de una comida", () => {
  it("separa el plato de lo que lo acompaña", () => {
    expect(splitName("3 scrambled eggs + toast + milk")).toEqual({ main: "3 scrambled eggs", sides: "toast + milk" });
    expect(splitName("Chicken with rice")).toEqual({ main: "Chicken with rice", sides: null });
  });
});
