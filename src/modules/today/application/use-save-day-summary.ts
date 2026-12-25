"use client";

import { useEffect } from "react";
import { useNow } from "@/shared/hooks/use-now";
import { todayKey } from "@/shared/lib/dates";
import { useUpdateDay } from "./use-day";
import { useDayPlan } from "./use-day-plan";

/**
 * Guarda cuánto se hizo hoy, que es lo que muestra Progreso. Corre en toda la app y no solo en Hoy:
 * si no, lo completado desde Gym, Comida o Idiomas no contaba hasta volver a abrir Hoy.
 */
export function useSaveDaySummary() {
  const now = useNow();
  const plan = useDayPlan(now);
  const updateDay = useUpdateDay(todayKey(now));
  const summary = plan && plan.blocks.length > 0 ? { done: plan.done, total: plan.total, ranKm: plan.ranKm } : null;
  const saved = plan?.log.summary;
  const changed = summary !== null && (!saved || saved.done !== summary.done || saved.total !== summary.total || saved.ranKm !== summary.ranKm);
  const key = summary ? `${plan?.log.id}/${summary.done}/${summary.total}/${summary.ranKm}` : "";

  useEffect(() => {
    if (changed && summary) updateDay.mutate((l) => ({ ...l, summary }));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo cuando cambia el resumen
  }, [key, changed]);
}
