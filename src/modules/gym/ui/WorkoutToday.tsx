"use client";

import { resolvePlanForDate, useDaySets, useRoutine } from "../application/use-workout";
import { WorkoutPlayer } from "./WorkoutPlayer";

/** El entrenamiento del día dentro del bloque de Hoy. */
export function WorkoutToday({ date }: { date: string }) {
  const { data: sets } = useDaySets(date);
  const routine = useRoutine();
  if (!sets || !routine) return null;
  const plan = resolvePlanForDate(date, sets, routine);
  if (!plan) return <p className="text-sm text-muted">{routine.length === 0 ? "Todavía no armaste tu rutina de gym." : "Hoy no toca entrenar."}</p>;
  if (plan.exercises.length === 0) return <p className="text-sm text-muted">Este día no tiene ejercicios.</p>;
  return <WorkoutPlayer date={date} plan={plan} inset />;
}
