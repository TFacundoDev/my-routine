"use client";

import { useSaveDaySummary } from "@/modules/today";

/** Mantiene al día el avance de hoy desde cualquier pantalla. No dibuja nada. */
export function DaySummarySync() {
  useSaveDaySummary();
  return null;
}
