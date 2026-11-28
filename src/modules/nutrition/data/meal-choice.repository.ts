import type { Meal, MealChoice, MealPick } from "../domain/meals";

export interface MealChoiceRepository {
  byDate(date: string): Promise<MealChoice[]>;
  between(from: string, to: string): Promise<MealChoice[]>;
  /** Guarda lo elegido para una comida; null la deja sin elegir. */
  choose(date: string, meal: Meal, pick: MealPick | null): Promise<MealChoice>;
}
