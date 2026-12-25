import { env } from "@/shared/config/env";
import { LocalMealChoiceRepository } from "./local-meal-choice.repository";
import { LocalOwnMealRepository } from "./local-own-meal.repository";
import type { MealChoiceRepository } from "./meal-choice.repository";
import type { OwnMealRepository } from "./own-meal.repository";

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

let ownMealRepository: OwnMealRepository | null = null;

export function getOwnMealRepository(): OwnMealRepository {
  if (!ownMealRepository) {
    switch (env.storageDriver) {
      case "local":
        ownMealRepository = new LocalOwnMealRepository();
        break;
    }
  }
  return ownMealRepository;
}
