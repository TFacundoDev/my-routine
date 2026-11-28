"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getMealChoiceRepository } from "../data";
import { proteinForDay, type Meal } from "../domain/meals";

export const nutritionKeys = {
  all: ["nutrition"] as const,
  day: (date: string) => ["nutrition", "day", date] as const,
  range: (from: string, to: string) => ["nutrition", "range", from, to] as const,
};

export function useMealChoices(date: string) {
  return useQuery({ queryKey: nutritionKeys.day(date), queryFn: () => getMealChoiceRepository().byDate(date) });
}

export function useChooseMeal() {
  const client = useQueryClient();
  return useMutation({
    scope: { id: "meal-choices" },
    mutationFn: ({ date, meal, optionKey }: { date: string; meal: Meal; optionKey: string | null }) =>
      getMealChoiceRepository().choose(date, meal, optionKey),
    onSuccess: () => client.invalidateQueries({ queryKey: nutritionKeys.all }),
  });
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
  const days = [...byDate.values()].filter((choices) => choices.some((c) => c.optionKey));
  if (days.length === 0) return null;
  return Math.round(days.reduce((sum, choices) => sum + proteinForDay(choices), 0) / days.length);
}
