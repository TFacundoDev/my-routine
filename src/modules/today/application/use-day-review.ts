"use client";

import { useQuery } from "@tanstack/react-query";
import { useEnglishDay } from "@/modules/english";
import { useStudyDay } from "@/modules/learning";
import { useWorkoutProgress } from "@/modules/gym";
import { hasChoice, useMealChoices } from "@/modules/nutrition";
import { useSettings } from "@/modules/settings";
import { getDayLogRepository } from "../data";
import { activeBlocks, buildDayPlan, isBlockDone, scheduleForDate, type PlannedBlock } from "../domain/day";
import { todayKeys } from "./use-day";

export type ReviewStatus = "done" | "skipped" | "pending";

export interface DayReview {
  /** Si ese día abriste la app (hay registro). Sin registro, los bloques son los del horario actual. */
  logged: boolean;
  blocks: Array<{ id: string; title: string; time: string; end: string; status: ReviewStatus }>;
}

/**
 * Cómo quedó un día pasado, para el calendario de Progreso: cada bloque hecho, salteado o sin hacer.
 * Solo lee: mirar un día no crea su registro. Usa las mismas reglas que Hoy (inglés, gym, comidas
 * y aprendizaje se marcan solos). Si cambiaste tu horario después, se ve el horario de ahora.
 */
export function useDayReview(date: string): DayReview | undefined {
  const { data: settings } = useSettings();
  const { data: logs } = useQuery({ queryKey: todayKeys.range(date, date), queryFn: () => getDayLogRepository().between(date, date) });
  const workout = useWorkoutProgress(date);
  const english = useEnglishDay(date, settings?.goals.englishMinutes ?? 60);
  const study = useStudyDay(date);
  const { data: mealChoices } = useMealChoices(date);
  if (!settings || !logs || !mealChoices) return undefined;

  const log = logs[0] ?? null;
  const plan: PlannedBlock[] = buildDayPlan(scheduleForDate(date, settings).blocks, log?.extraBlocks ?? []);
  const skipped = new Set(log?.skippedBlockIds ?? []);
  const counted = new Set(activeBlocks(plan, skipped).map((b) => b.id));
  const manualDone = new Set(log?.doneBlockIds ?? []);
  const autoDone = new Set(
    plan
      .filter(
        (b) =>
          (b.kind === "english" && english?.complete) ||
          (b.kind === "gym" && workout !== null && workout.total > 0 && workout.done >= workout.total) ||
          (b.kind === "study" && study?.done) ||
          (b.kind === "meal" && b.meal !== null && mealChoices.some((c) => c.meal === b.meal && hasChoice(c))),
      )
      .map((b) => b.id),
  );

  return {
    logged: log !== null,
    blocks: plan.map((b) => ({
      id: b.id,
      title: b.title,
      time: b.time,
      end: b.end,
      status: !counted.has(b.id) ? "skipped" : isBlockDone(b, manualDone, autoDone) ? "done" : "pending",
    })),
  };
}
