import { describe, expect, it } from "vitest";
import { amountFor, amountLabel, proteinOf, recipeOf } from "./amount";
import { choiceName, choiceProtein, findMeal } from "./meals";

const find = (key: string) => {
  const found = findMeal("dinner")
    .dishes.flatMap((d) => d.versions)
    .find((v) => v.key === key);
  if (!found) throw new Error(key);
  return found;
};

describe("cuánto se come de un plato", () => {
  const empanadas = find("d-empanadas");
  const pie = find("l-shepherd");

  it("sin decirlo es lo habitual, y más cantidad suma más proteína", () => {
    expect(proteinOf(empanadas, null)).toBe(empanadas.protein);
    expect(proteinOf(empanadas, 6)).toBe(empanadas.protein * 2);
    expect(recipeOf(empanadas, 6).disc).toBe(6);
  });

  it("para llegar a una proteína, la menor cantidad que se pueda servir", () => {
    for (const option of [empanadas, pie]) {
      const amount = amountFor(option, 40);
      expect(proteinOf(option, amount)).toBeGreaterThanOrEqual(39);
      expect(proteinOf(option, amount - option.serving.step)).toBeLessThan(40);
    }
    expect(Number.isInteger(amountFor(empanadas, 40))).toBe(true);
    // Lo habitual alcanza justo para lo que da.
    expect(amountFor(empanadas, empanadas.protein)).toBe(3);
    expect(amountFor(pie, 1)).toBe(0.5);
  });

  it("se nombra solo cuando aporta algo", () => {
    expect(amountLabel(empanadas, null)).toBe("3 units");
    expect(amountLabel(pie, null)).toBeNull();
    expect(amountLabel(pie, 1.5)).toBe("1½ portions");
  });

  it("lo anotado cuenta con su cantidad, y lo de antes, sin cantidad, sigue igual", () => {
    expect(choiceProtein({ optionKey: "d-empanadas", amount: 6 })).toBe(empanadas.protein * 2);
    expect(choiceProtein({ optionKey: "d-empanadas" })).toBe(empanadas.protein);
    expect(choiceName({ optionKey: "d-empanadas", amount: 5 })).toBe("Beef empanadas (5 units)");
    expect(choiceName({ optionKey: "l-shepherd" })).toBe("Shepherd's pie");
  });
});
