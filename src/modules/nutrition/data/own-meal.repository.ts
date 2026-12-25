import type { Meal, OwnMeal } from "../domain/meals";

export interface OwnMealRepository {
  /** Las comidas propias de una comida del día, en el orden en que se agregaron. */
  byMeal(meal: Meal): Promise<OwnMeal[]>;
  add(meal: Meal, name: string, protein: number | null): Promise<OwnMeal>;
  remove(id: string): Promise<void>;
  restore(id: string): Promise<void>;
}
