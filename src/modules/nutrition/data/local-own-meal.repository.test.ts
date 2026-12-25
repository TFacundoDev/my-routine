import { beforeEach, describe, expect, it } from "vitest";
import { AppDatabase, setDbForTesting } from "@/shared/infrastructure/db";
import { hasOwnMeal } from "../domain/meals";
import { LocalOwnMealRepository } from "./local-own-meal.repository";

describe("comidas propias (local)", () => {
  beforeEach(() => setDbForTesting(new AppDatabase(`test-${crypto.randomUUID()}`)));

  it("cada comida del día tiene su lista, y quitar una se puede deshacer", async () => {
    const repo = new LocalOwnMealRepository();
    const chipa = await repo.add("breakfast", " Chipá ", 12);
    await repo.add("lunch", "Guiso", null);
    expect((await repo.byMeal("breakfast")).map((m) => m.name)).toEqual(["Chipá"]);

    await repo.remove(chipa.id);
    expect(await repo.byMeal("breakfast")).toEqual([]);
    expect(await repo.byMeal("lunch")).toHaveLength(1);

    await repo.restore(chipa.id);
    expect(await repo.byMeal("breakfast")).toHaveLength(1);
  });

  it("reconoce una repetida aunque cambien las mayúsculas o los espacios", () => {
    expect(hasOwnMeal([{ name: "Chipá con mate" }], " chipá con MATE ")).toBe(true);
    expect(hasOwnMeal([{ name: "Chipá con mate" }], "Chipá")).toBe(false);
  });
});
