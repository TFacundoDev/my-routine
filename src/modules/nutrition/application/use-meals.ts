"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getMealChoiceRepository, getOwnMealRepository } from "../data";
import { hasChoice, proteinForDay, type Meal, type MealPick } from "../domain/meals";

export const nutritionKeys = {
  all: ["nutrition"] as const,
  day: (date: string) => ["nutrition", "day", date] as const,
  own: (meal: Meal) => ["nutrition", "own", meal] as const,
  range: (from: string, to: string) => ["nutrition", "range", from, to] as const,
};

export function useMealChoices(date: string) {
  return useQuery({ queryKey: nutritionKeys.day(date), queryFn: () => getMealChoiceRepository().byDate(date) });
}

export function useChooseMeal() {
  const client = useQueryClient();
  return useMutation({
    scope: { id: "meal-choices" },
    mutationFn: ({ date, meal, pick }: { date: string; meal: Meal; pick: MealPick | null }) =>
      getMealChoiceRepository().choose(date, meal, pick),
    onSuccess: () => client.invalidateQueries({ queryKey: nutritionKeys.all }),
  });
}

/** Las comidas que agregaste a una comida del día. */
export function useOwnMeals(meal: Meal) {
  return useQuery({ queryKey: nutritionKeys.own(meal), queryFn: () => getOwnMealRepository().byMeal(meal) });
}

export function useOwnMealActions(meal: Meal) {
  const client = useQueryClient();
  const onSuccess = () => client.invalidateQueries({ queryKey: nutritionKeys.own(meal) });
  const repo = getOwnMealRepository;
  return {
    add: useMutation({ mutationFn: ({ name, protein }: { name: string; protein: number | null }) => repo().add(meal, name, protein), onSuccess }),
    remove: useMutation({ mutationFn: (id: string) => repo().remove(id), onSuccess }),
    restore: useMutation({ mutationFn: (id: string) => repo().restore(id), onSuccess }),
  };
}

/** Promedio diario de proteína en los días con alguna comida elegida. */
export function useProteinAverage(from: string, to: string): number | null | undefined {
  const { data } = useQuery({
    queryKey: nutritionKeys.range(from, to),
    queryFn: () => getMealChoiceRepository().between(from, to),
  });
  if (!data) return undefined;
  const byDate = new Map<string, typeof data>();
  for (const c of data) byDate.set(c.date, [...(byDate.get(c.date) ?? []), c]);
  const days = [...byDate.values()].filter((choices) => choices.some(hasChoice));
  if (days.length === 0) return null;
  return Math.round(days.reduce((sum, choices) => sum + proteinForDay(choices), 0) / days.length);
}
