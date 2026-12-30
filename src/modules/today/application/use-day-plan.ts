"use client";

import { useEnglishDay } from "@/modules/english";
import { useWorkoutProgress } from "@/modules/gym";
import { useStudyDoneBlocks } from "@/modules/learning";
import { hasChoice, useMealChoices } from "@/modules/nutrition";
import { useSettings, type BlockKind, type Settings } from "@/modules/settings";
import { t } from "@/shared/i18n";
import { minutesOfDay, todayKey } from "@/shared/lib/dates";
import { activeBlocks, buildDayPlan, currentBlockId, isBlockDone, scheduleForDate, type BlockProgress, type DaySchedule, type PlannedBlock } from "../domain/day";
import type { DayLog } from "../domain/day-log";
import { useDayLog } from "./use-day";

export interface DayPlan {
  settings: Settings;
  log: DayLog;
  schedule: DaySchedule;
  /** Todo lo del día, incluidos los salteados y reemplazados. */
  blocks: PlannedBlock[];
  /** Los que cuentan para el avance. */
  counted: PlannedBlock[];
  /** Cuántos de los que cuentan están hechos. */
  done: number;
  total: number;
  /** Kilómetros corridos hoy (0 si no se marcó el bloque de correr). */
  ranKm: number;
  /** El bloque de esta hora (null si no hay ninguno). */
  current: PlannedBlock | null;
  /** Primer bloque de aprendizaje: se queda con lo anotado sin bloque. */
  firstStudyId: string | null;
  isDone: (block: PlannedBlock) => boolean;
  isSkipped: (block: PlannedBlock) => boolean;
  /** Marcado a mano (y no solo porque se completó lo de adentro). */
  isManual: (block: PlannedBlock) => boolean;
  /** Se marca solo al completar lo de adentro: comidas, aprendizaje, e inglés o gym mientras les falte algo. */
  completesItself: (block: PlannedBlock) => boolean;
  progressFor: (kind: BlockKind) => BlockProgress | null;
  /** El título al abrir un bloque; en el de gym dice también qué se entrena ("Gym: Espalda y bíceps"). En la lista va solo el nombre. */
  detailTitle: (block: PlannedBlock) => string;
}

/** El plan de hoy ya resuelto: qué bloques hay, cuáles están hechos y cuánto falta. undefined mientras carga. */
export function useDayPlan(now: Date): DayPlan | undefined {
  const date = todayKey(now);
  const { data: settings } = useSettings();
  const { data: log } = useDayLog(date);
  const workout = useWorkoutProgress(date);
  const english = useEnglishDay(date, settings?.goals.englishMinutes ?? 60);
  const { data: mealChoices } = useMealChoices(date);

  const schedule = settings ? scheduleForDate(date, settings) : null;
  const blocks = schedule && log ? buildDayPlan(schedule.blocks, log.extraBlocks) : [];
  const skipped = new Set(log?.skippedBlockIds ?? []);
  const counted = activeBlocks(blocks, skipped);
  const studyIds = counted.filter((b) => b.kind === "study").map((b) => b.id);
  const studyDone = useStudyDoneBlocks(date, studyIds);

  const progressFor = (kind: BlockKind): BlockProgress | null => {
    if (kind === "english" && english) {
      return { value: Math.min(english.minutes, english.goal), max: english.goal, unit: t("min"), complete: english.complete };
    }
    if (kind === "gym" && workout) {
      return { value: workout.done, max: workout.total, unit: t("exercises"), complete: workout.total > 0 && workout.done >= workout.total };
    }
    return null;
  };

  const completedInside = (block: PlannedBlock): boolean => {
    if (block.kind === "meal") return (mealChoices ?? []).some((c) => c.meal === block.meal && hasChoice(c));
    if (block.kind === "study") return studyDone?.has(block.id) ?? false;
    return progressFor(block.kind)?.complete ?? false;
  };
  const autoDone = new Set(counted.filter(completedInside).map((b) => b.id));
  const manualDone = new Set(log?.doneBlockIds ?? []);
  const isSkipped = (block: PlannedBlock) => skipped.has(block.id);
  const isDone = (block: PlannedBlock) => !isSkipped(block) && isBlockDone(block, manualDone, autoDone);

  const done = counted.filter(isDone).length;
  const total = counted.length;
  const ranKm = counted.some((b) => b.kind === "run" && isDone(b)) ? (log?.runKm ?? settings?.goals.runKm ?? 0) : 0;
  const currentId = currentBlockId(counted, minutesOfDay(now));

  // Se espera a todo: si no, un día ya completo parecería completarse al abrir.
  if (!settings || !log || !schedule || !mealChoices || !studyDone || !english) return undefined;
  return {
    settings,
    log,
    schedule,
    blocks,
    counted,
    done,
    total,
    ranKm,
    current: counted.find((b) => b.id === currentId) ?? null,
    firstStudyId: studyIds[0] ?? null,
    isDone,
    isSkipped,
    isManual: (block) => manualDone.has(block.id),
    completesItself: (block) => {
      if (block.kind === "study" || (block.kind === "meal" && block.meal !== null)) return true;
      // Un gym sin ejercicios ese día se puede marcar a mano.
      const progress = progressFor(block.kind);
      return progress !== null && progress.max > 0 && !progress.complete;
    },
    progressFor,
    detailTitle: (block) => (block.kind === "gym" && workout?.focus ? `${block.title}: ${workout.focus}` : block.title),
  };
}
