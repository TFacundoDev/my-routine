"use client";

import { t } from "@/shared/i18n";
import { resolvePlanForDate, useDaySets, useRoutine } from "../application/use-workout";
import { WorkoutPlayer } from "./WorkoutPlayer";

/** El entrenamiento del día dentro del bloque de Hoy. */
export function WorkoutToday({ date }: { date: string }) {
  const { data: sets } = useDaySets(date);
  const routine = useRoutine();
  if (!sets || !routine) return null;
  const plan = resolvePlanForDate(date, sets, routine);
  if (!plan) return <p className="text-sm text-muted">{routine.length === 0 ? t("You don't have a gym routine yet.") : t("No workout today.")}</p>;
  if (plan.exercises.length === 0) return <p className="text-sm text-muted">{t("This day has no exercises.")}</p>;
  return <WorkoutPlayer date={date} plan={plan} inset />;
}
