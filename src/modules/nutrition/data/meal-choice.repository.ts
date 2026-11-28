import type { Meal, MealChoice } from "../domain/meals";

export interface MealChoiceRepository {
  byDate(date: string): Promise<MealChoice[]>;
  between(from: string, to: string): Promise<MealChoice[]>;
  choose(date: string, meal: Meal, optionKey: string | null): Promise<MealChoice>;
}
