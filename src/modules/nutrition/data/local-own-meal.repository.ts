import { createEntity, softDelete, touch } from "@/shared/domain/entity";
import { LocalTable } from "@/shared/infrastructure/local-table";
import { ownMealSchema, type Meal, type OwnMeal } from "../domain/meals";
import type { OwnMealRepository } from "./own-meal.repository";

export class LocalOwnMealRepository implements OwnMealRepository {
  private readonly table = new LocalTable<OwnMeal>("ownMeals", ownMealSchema);

  async byMeal(meal: Meal): Promise<OwnMeal[]> {
    return (await this.table.where("meal", meal)).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  add(meal: Meal, name: string, protein: number | null): Promise<OwnMeal> {
    return this.table.put(createEntity<OwnMeal>({ meal, name: name.trim(), protein }));
  }

  async remove(id: string): Promise<void> {
    const own = await this.table.get(id);
    if (own) await this.table.put(softDelete(own));
  }

  async restore(id: string): Promise<void> {
    const own = (await this.table.allIncludingDeleted()).find((m) => m.id === id);
    if (own) await this.table.put({ ...touch(own, {}), deletedAt: null });
  }
}
