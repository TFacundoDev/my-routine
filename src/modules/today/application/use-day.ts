"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getDayLogRepository } from "../data";
import { dayResult, type DayResult } from "../domain/day";
import type { DayLog } from "../domain/day-log";

export const todayKeys = {
  all: ["today"] as const,
  day: (date: string) => ["today", "day", date] as const,
  range: (from: string, to: string) => ["today", "range", from, to] as const,
};

export function useDayLog(date: string) {
  return useQuery({ queryKey: todayKeys.day(date), queryFn: () => getDayLogRepository().getOrCreate(date) });
}

/**
 * Actualiza el registro del día con una función sobre la versión actual.
 * Actualización optimista: la UI cambia al instante y se revierte si falla.
 */
export function useUpdateDay(date: string) {
  const client = useQueryClient();
  const key = todayKeys.day(date);
  return useMutation({
    // Mismo scope = los cambios del día se aplican de a uno, en orden.
    scope: { id: `day-${date}` },
    mutationFn: (update: (log: DayLog) => DayLog) => getDayLogRepository().update(date, update),
    onMutate: async (update) => {
      await client.cancelQueries({ queryKey: key });
      const previous = client.getQueryData<DayLog>(key);
      if (previous) client.setQueryData(key, update(previous));
      return { previous };
    },
    onError: (_error, _update, context) => {
      if (context?.previous) client.setQueryData(key, context.previous);
    },
    onSuccess: (saved) => {
      client.setQueryData(key, saved);
      void client.invalidateQueries({ queryKey: ["today", "range"] });
    },
  });
}

/** Cómo terminó un día: su resultado y cuántos bloques se hicieron de los que contaban. */
export interface DayStatus {
  result: DayResult;
  done: number;
  total: number;
}

/** Resultado de cada día del rango (para Progreso). */
export function useDayResults(from: string, to: string): Record<string, DayStatus> | undefined {
  const { data } = useQuery({
    queryKey: todayKeys.range(from, to),
    queryFn: () => getDayLogRepository().between(from, to),
  });
  if (!data) return undefined;
  return Object.fromEntries(data.map((log) => [log.date, { result: dayResult(log.summary), done: log.summary?.done ?? 0, total: log.summary?.total ?? 0 }]));
}

/** Kilómetros corridos en el rango, según los días con el bloque de correr hecho. */
export function useRunKmBetween(from: string, to: string): number | undefined {
  const { data } = useQuery({
    queryKey: todayKeys.range(from, to),
    queryFn: () => getDayLogRepository().between(from, to),
  });
  return data?.reduce((sum, log) => sum + (log.summary?.ranKm ?? 0), 0);
}
