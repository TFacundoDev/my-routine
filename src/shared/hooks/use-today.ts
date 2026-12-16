"use client";

import { todayKey, type DateKey } from "@/shared/lib/dates";
import { useNow } from "./use-now";

/**
 * Fecha de hoy que cambia sola a medianoche (revisa cada minuto).
 * Así, con la app abierta, lo que anotás después de las 00:00 va al día nuevo.
 */
export function useToday(): DateKey {
  return todayKey(useNow());
}
