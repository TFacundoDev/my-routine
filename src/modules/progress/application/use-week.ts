"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEnglishMinutesBetween, useNewWordsBetween } from "@/modules/english";
import { useGymDaysBetween, useStrengthHistory } from "@/modules/gym";
import { useLearnedBetween } from "@/modules/learning";
import { useProteinAverage } from "@/modules/nutrition";
import { useDayResults, useRunKmBetween, type DayStatus } from "@/modules/today";
import { addDays, weekDays } from "@/shared/lib/dates";
import { getBodyWeightRepository } from "../data";
import type { WeekStats } from "../domain/progress";

export const progressKeys = {
  weights: (from: string, to: string) => ["progress", "weights", from, to] as const,
};

export interface WeekData {
  days: Array<{ date: string } & DayStatus>;
  stats: WeekStats;
}

/** Junta lo que aporta cada módulo para una semana. */
export function useWeek(weekStart: string): WeekData | undefined {
  const end = addDays(weekStart, 6);
  const results = useDayResults(weekStart, end);
  const gymDays = useGymDaysBetween(weekStart, end);
  const englishMinutes = useEnglishMinutesBetween(weekStart, end);
  const newWords = useNewWordsBetween(weekStart, end);
  const learnedItems = useLearnedBetween(weekStart, end);
  const proteinAverage = useProteinAverage(weekStart, end);
  const runKm = useRunKmBetween(weekStart, end);

  if (
    results === undefined ||
    gymDays === undefined ||
    englishMinutes === undefined ||
    newWords === undefined ||
    learnedItems === undefined ||
    proteinAverage === undefined ||
    runKm === undefined
  ) {
    return undefined;
  }

  const days = weekDays(weekStart).map((date) => ({ date, ...(results[date] ?? { result: "empty" as const, done: 0, total: 0 }) }));
  return {
    days,
    stats: {
      completeDays: days.filter((d) => d.result === "complete").length,
      partialDays: days.filter((d) => d.result === "partial").length,
      gymDays,
      englishMinutes,
      newWords,
      learnedItems,
      proteinAverage,
      runKm,
    },
  };
}

export function useBodyWeights(weekStarts: string[]) {
  const from = weekStarts[0] ?? "";
  const to = weekStarts.at(-1) ?? from;
  return useQuery({
    queryKey: progressKeys.weights(from, to),
    queryFn: async () => {
      const rows = await getBodyWeightRepository().between(from, to);
      return weekStarts.map((w) => rows.find((r) => r.weekStart === w)?.kg ?? null);
    },
  });
}

export function useLatestBodyWeight() {
  return useQuery({ queryKey: ["progress", "weights", "latest"], queryFn: () => getBodyWeightRepository().latest() });
}

export function useSaveBodyWeight() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ weekStart, kg }: { weekStart: string; kg: number }) => getBodyWeightRepository().save(weekStart, kg),
    onSuccess: () => client.invalidateQueries({ queryKey: ["progress", "weights"] }),
  });
}

export { useStrengthHistory };
