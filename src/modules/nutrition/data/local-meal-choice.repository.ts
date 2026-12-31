import { createEntity, touch } from "@/shared/domain/entity";
import { LocalTable } from "@/shared/infrastructure/local-table";
import { mealChoiceSchema, type Meal, type MealChoice, type MealPick } from "../domain/meals";
import type { MealChoiceRepository } from "./meal-choice.repository";

export class LocalMealChoiceRepository implements MealChoiceRepository {
  private readonly table = new LocalTable<MealChoice>("mealChoices", mealChoiceSchema);

  byDate(date: string): Promise<MealChoice[]> {
    return this.table.where("date", date);
  }

  between(from: string, to: string): Promise<MealChoice[]> {
    return this.table.between("date", from, to);
  }

  async choose(date: string, meal: Meal, pick: MealPick | null): Promise<MealChoice> {
    const fields = {
      optionKey: pick && "optionKey" in pick ? pick.optionKey : null,
      amount: pick && "optionKey" in pick ? (pick.amount ?? null) : null,
      customName: pick && "customName" in pick ? pick.customName : null,
      customProtein: pick && "customName" in pick ? pick.customProtein : null,
    };
    const existing = (await this.byDate(date)).find((c) => c.meal === meal);
    return this.table.put(existing ? touch(existing, fields) : createEntity<MealChoice>({ date, meal, ...fields }));
  }
}
