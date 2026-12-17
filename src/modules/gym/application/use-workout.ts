"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createEntity, touch } from "@/shared/domain/entity";
import { addDays, isWeekend, weekdayIndex } from "@/shared/lib/dates";
import { getRoutineRepository, getWorkoutRepository } from "../data";
import { findExercise, keyLifts, planForWeekday, type DayPlan, type ExerciseDef } from "../domain/plan";
import { isExerciseComplete, type SetLog } from "../domain/workout";

export const gymKeys = {
  all: ["gym"] as const,
  day: (date: string) => ["gym", "day", date] as const,
  swaps: () => ["gym", "swaps"] as const,
  last: (date: string, weekday: number, swaps: Record<string, string>) => ["gym", "last", date, weekday, swaps] as const,
  range: (from: string, to: string) => ["gym", "range", from, to] as const,
  routine: () => ["gym", "routine"] as const,
};

/** La rutina de la semana (undefined mientras carga; vacía si todavía no se armó). */
export function useRoutine(): DayPlan[] | undefined {
  const { data } = useQuery({ queryKey: gymKeys.routine(), queryFn: () => getRoutineRepository().days() });
  return data;
}

/** Guarda la rutina editada. El cambio se ve al instante. */
export function useSaveRoutine() {
  const client = useQueryClient();
  return useMutation({
    scope: { id: "gym-routine" },
    mutationFn: (days: DayPlan[]) => getRoutineRepository().save(days),
    onMutate: (days) => client.setQueryData(gymKeys.routine(), days),
    onSuccess: (days) => client.setQueryData(gymKeys.routine(), days),
  });
}

/** Carga la rutina de ejemplo en lugar de la actual. */
export function useExampleRoutine() {
  const client = useQueryClient();
  return useMutation({
    scope: { id: "gym-routine" },
    mutationFn: () => getRoutineRepository().useExample(),
    onSuccess: (days) => client.setQueryData(gymKeys.routine(), days),
  });
}

/** Qué día de la rutina corresponde por defecto a una fecha (fin de semana → lunes). */
export function defaultWeekday(date: string): number {
  return isWeekend(date) ? 0 : weekdayIndex(date);
}

export function useDaySets(date: string) {
  return useQuery({ queryKey: gymKeys.day(date), queryFn: () => getWorkoutRepository().setsByDate(date) });
}

export function useSwaps() {
  return useQuery({
    queryKey: gymKeys.swaps(),
    queryFn: async () => {
      const swaps = await getWorkoutRepository().swaps();
      return Object.fromEntries(swaps.map((s) => [s.exerciseKey, s.replacement])) as Record<string, string>;
    },
  });
}

/** Última sesión de cada ejercicio del día, tal como se hace ahora (original o reemplazo). */
export function useLastSessions(date: string, plan: DayPlan, swaps: Record<string, string>) {
  return useQuery({
    queryKey: gymKeys.last(date, plan.weekday, swaps),
    queryFn: async () => {
      const repo = getWorkoutRepository();
      const entries = await Promise.all(
        plan.exercises.map(async (e) => [e.key, await repo.lastSession(e.key, date, swaps[e.key] ?? null)] as const),
      );
      return Object.fromEntries(entries) as Record<string, SetLog[]>;
    },
  });
}

interface SaveSetInput {
  date: string;
  exerciseKey: string;
  setIndex: number;
  patch: Partial<Pick<SetLog, "kg" | "reps" | "done" | "performedAs">>;
}

export function useSaveSet() {
  const client = useQueryClient();
  return useMutation({
    scope: { id: "gym-sets" },
    mutationFn: async ({ date, exerciseKey, setIndex, patch }: SaveSetInput) => {
      const repo = getWorkoutRepository();
      const existing = (await repo.setsByDate(date)).find((s) => s.exerciseKey === exerciseKey && s.setIndex === setIndex);
      const next = existing
        ? touch(existing, patch)
        : createEntity<SetLog>({ date, exerciseKey, setIndex, kg: null, reps: null, done: false, performedAs: null, ...patch });
      return repo.saveSet(next);
    },
    onSuccess: (_saved, { date }) => client.invalidateQueries({ queryKey: gymKeys.day(date) }),
  });
}

export function useSetSwap() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ exerciseKey, replacement }: { exerciseKey: string; replacement: string | null }) =>
      getWorkoutRepository().setSwap(exerciseKey, replacement),
    onSuccess: () => client.invalidateQueries({ queryKey: gymKeys.swaps() }),
  });
}

/** Plan que se está haciendo en una fecha: el de los ejercicios ya registrados, o el del día. */
export function resolvePlanForDate(date: string, sets: SetLog[], days: DayPlan[]): DayPlan | null {
  const loggedKey = sets.find((s) => s.done)?.exerciseKey;
  const fromLogs = loggedKey ? days.find((p) => p.exercises.some((e) => e.key === loggedKey)) : undefined;
  if (fromLogs) return fromLogs;
  if (isWeekend(date)) return null;
  return planForWeekday(weekdayIndex(date), days) ?? null;
}

/** Avance del entrenamiento del día, para mostrar en Hoy. */
export function useWorkoutProgress(date: string): { done: number; total: number } | null {
  const { data: sets } = useDaySets(date);
  const days = useRoutine();
  if (!sets || !days) return null;
  const plan = resolvePlanForDate(date, sets, days);
  if (!plan) return null;
  const done = plan.exercises.filter((e) => isExerciseComplete(e, sets)).length;
  return { done, total: plan.exercises.length };
}

export interface WorkoutSummary {
  name: string;
  focus: string;
  exercises: Array<{ key: string; name: string; measure: ExerciseDef["measure"]; complete: boolean; sets: Array<{ index: number; kg: number | null; reps: number | null }> }>;
}

/** Qué se hizo en el gym ese día: cada ejercicio con sus series hechas, para el detalle en Hoy. */
export function useWorkoutSummary(date: string): WorkoutSummary | null {
  const { data: sets } = useDaySets(date);
  const days = useRoutine();
  if (!sets || !days) return null;
  const plan = resolvePlanForDate(date, sets, days);
  if (!plan) return null;
  return {
    name: plan.name,
    focus: plan.focus,
    exercises: plan.exercises.map((e) => {
      const done = sets.filter((s) => s.exerciseKey === e.key && s.done).sort((a, b) => a.setIndex - b.setIndex);
      return {
        key: e.key,
        name: done.find((s) => s.performedAs)?.performedAs ?? e.name,
        measure: e.measure,
        complete: isExerciseComplete(e, sets),
        sets: done.map((s) => ({ index: s.setIndex, kg: s.kg, reps: s.reps })),
      };
    }),
  };
}

export function useSetsBetween(from: string, to: string) {
  return useQuery({ queryKey: gymKeys.range(from, to), queryFn: () => getWorkoutRepository().setsBetween(from, to) });
}

/** Días con al menos una serie hecha dentro del rango. */
export function useGymDaysBetween(from: string, to: string): number | undefined {
  const { data } = useSetsBetween(from, to);
  return data ? new Set(data.filter((s) => s.done).map((s) => s.date)).size : undefined;
}

export interface StrengthSeries {
  key: string;
  label: string;
  /** Kilos máximos por semana (null si no entrenó ese ejercicio). */
  values: Array<number | null>;
}

/** Máximo de kilos por semana en los ejercicios principales. */
export function useStrengthHistory(weekStarts: string[]): StrengthSeries[] | undefined {
  const from = weekStarts[0] ?? "";
  const to = addDays(weekStarts.at(-1) ?? from, 6);
  const { data } = useSetsBetween(from, to);
  const routine = useRoutine();
  if (!data || !routine) return undefined;
  return keyLifts(routine).map((lift) => ({
    key: lift.key,
    label: lift.label,
    values: weekStarts.map((start) => {
      const end = addDays(start, 6);
      const kgs = data
        // Solo el ejercicio original: los kilos de un reemplazo no son comparables.
        .filter((s) => s.exerciseKey === lift.key && s.performedAs === null && s.done && s.kg !== null && s.date >= start && s.date <= end)
        .map((s) => s.kg ?? 0);
      return kgs.length ? Math.max(...kgs) : null;
    }),
  }));
}

export { findExercise };
