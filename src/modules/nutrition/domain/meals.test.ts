import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DISHES, DISH_GROUPS } from "./dishes";
import { choiceName, currentMeal, mealInSchedule, findMeal, MEALS, proteinForDay, splitName, visibleDishes } from "./meals";

describe("comidas", () => {
  it("tiene las cinco comidas del día", () => {
    expect(MEALS.map((m) => m.meal)).toEqual(["breakfast", "lunch", "snack", "dinner", "dessert"]);
  });

  it("suma solo la proteína de lo que anotaste", () => {
    expect(proteinForDay([])).toBe(0);
    expect(proteinForDay([{ optionKey: "b-eggs" }, { optionKey: "l-chicken-rice.leg" }, { optionKey: null }])).toBe(78);
  });

  it("oculta las variantes con alimentos que no comés, y el plato entero si no queda ninguna", () => {
    const names = (hidden: string[]) => visibleDishes(findMeal("breakfast"), hidden).map((d) => d.key);
    expect(names([])).toContain("b-omelette");
    expect(names(["eggs"])).not.toContain("b-omelette");
    // Sin huevo, el revuelto no va; las tostadas con queso siguen aunque no comas jamón.
    const toast = visibleDishes(findMeal("breakfast"), ["ham"]).find((d) => d.key === "b-cheese");
    expect(toast?.versions.map((v) => v.key)).toEqual(["b-cheese", "b-cheese.spread", "b-cheese.ricotta"]);
  });

  it("si la de siempre no se puede, muestra la primera variante que sí", () => {
    const lunch = visibleDishes(findMeal("lunch"), ["fish"]).find((d) => d.key === "l-fish");
    expect(lunch?.versions[0].key).toBe("l-fish.tuna");
  });

  it("elige la comida según la hora", () => {
    expect(currentMeal(7 * 60)).toBe("breakfast");
    expect(currentMeal(13 * 60)).toBe("lunch");
    expect(currentMeal(16 * 60)).toBe("snack");
    expect(currentMeal(20 * 60 + 30)).toBe("dinner");
    expect(currentMeal(22 * 60)).toBe("dessert");
  });

  it("cada variante tiene su dibujo", () => {
    const missing = MEALS.flatMap((m) => m.dishes.flatMap((d) => d.versions.map((v) => v.key))).filter((key) => !existsSync(`public/meals/${key}.webp`));
    expect(missing).toEqual([]);
  });

  it("las claves de opciones no se repiten", () => {
    const keys = Object.values(DISHES).flatMap((dishes) => dishes.flatMap((d) => d.versions.map((v) => v.key)));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("lo mismo se puede almorzar que cenar, y cada plato está en un solo grupo", () => {
    const keys = (meal: "lunch" | "dinner") => findMeal(meal).dishes.map((d) => d.key);
    expect(keys("dinner")[0]).toBe("d-chicken");
    expect(keys("lunch").sort()).toEqual(keys("dinner").sort());
    expect(DISH_GROUPS.flatMap((g) => g.dishes).sort()).toEqual(keys("lunch").sort());
  });
});

describe("lo que comiste", () => {
  it("algo escrito a mano suma la proteína que anotaste, o nada si no sabés", () => {
    const custom = { optionKey: null, customName: "Empanadas", customProtein: 20 };
    expect(proteinForDay([custom, { optionKey: "b-eggs" }])).toBe(52);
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
