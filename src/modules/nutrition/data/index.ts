import { env } from "@/shared/config/env";
import { LocalMealChoiceRepository } from "./local-meal-choice.repository";
import type { MealChoiceRepository } from "./meal-choice.repository";

let repository: MealChoiceRepository | null = null;

export function getMealChoiceRepository(): MealChoiceRepository {
  if (!repository) {
    switch (env.storageDriver) {
      case "local":
        repository = new LocalMealChoiceRepository();
        break;
    }
  }
  return repository;
}
