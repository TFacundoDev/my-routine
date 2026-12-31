import { describe, expect, it } from "vitest";
import { MEALS } from "./meals";
import { formatAmount, portions, recipeFoods, recipeProtein } from "./ingredients";

describe("lo que lleva un plato", () => {
  it("muestra la medida de cocina, el peso y la proteína de cada cosa", () => {
    expect(portions({ egg: 3, milk: 1, chicken: 1.2 })).toEqual([
      { key: "egg", name: "Egg", measure: "3 units", weight: "150 g", protein: 19 },
      { key: "milk", name: "Milk", measure: "1 glass", weight: "250 ml", protein: 8 },
      { key: "chicken", name: "Chicken breast", measure: "1¼ palms", weight: "120 g", protein: 37 },
    ]);
  });

  it("las cantidades se dicen en cuartos", () => {
    expect([0.1, 0.5, 0.7, 1, 1.2, 1.5, 2.9].map(formatAmount)).toEqual(["¼", "½", "¾", "1", "1¼", "1½", "3"]);
  });

  it("la proteína del plato es la suma, y los alimentos ocultables no se repiten", () => {
    expect(recipeProtein({ egg: 3, milk: 1 })).toBe(27);
    expect(recipeFoods({ milk: 1, latte: 1, egg: 1, rice: 1 })).toEqual(["milk", "eggs"]);
  });

  it("todos los platos tienen una cantidad de proteína posible para una persona", () => {
    for (const { protein, key } of MEALS.flatMap((m) => m.dishes.flatMap((d) => d.versions))) {
      expect(protein, key).toBeGreaterThan(3);
      expect(protein, key).toBeLessThan(70);
    }
  });
});
