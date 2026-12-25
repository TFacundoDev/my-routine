"use client";

import { useSettings } from "@/modules/settings";
import { useCountdown } from "@/shared/hooks/use-countdown";
import { useDaySets, useLastSessions, useSaveSet, useSetSwap, useSwaps } from "../application/use-workout";
import type { DayPlan, ExerciseDef } from "../domain/plan";
import { SetRow } from "./SetRow";

/** Lo que necesita cada tarjeta de ejercicio para anotar series, y el descanso. Lo usan Gym y el bloque de gym de Hoy. */
export function useExerciseCards(date: string, plan: DayPlan) {
  const { data: sets = [] } = useDaySets(date);
  const { data: swaps } = useSwaps();
  const { data: lastSessions = {} } = useLastSessions(date, plan, swaps ?? {});
  const { data: settings } = useSettings();
  const saveSet = useSaveSet();
  const setSwap = useSetSwap();
  const rest = useCountdown();

  const cardProps = (exercise: ExerciseDef, i: number) => ({
    number: i + 1,
    exercise,
    replacement: swaps?.[exercise.key],
    sets: sets.filter((s) => s.exerciseKey === exercise.key),
    lastSession: lastSessions[exercise.key] ?? [],
    onSwap: (replacement: string | null) => setSwap.mutate({ exerciseKey: exercise.key, replacement }),
    onToggleComplete: (done: boolean) => {
      // Marca todas las series de una vez. Lo que ya cargaste (kg, reps) se mantiene.
      for (let setIndex = 1; setIndex <= exercise.sets; setIndex++) {
        saveSet.mutate({ date, exerciseKey: exercise.key, setIndex, patch: { done, performedAs: swaps?.[exercise.key] ?? null } });
      }
    },
    onSaveSet: (setIndex: number, patch: { kg?: number | null; reps?: number | null; done?: boolean }) => {
      saveSet.mutate({ date, exerciseKey: exercise.key, setIndex, patch: { ...patch, performedAs: swaps?.[exercise.key] ?? null } });
      if (patch.done) rest.start(settings?.goals.restSeconds ?? 90);
    },
    renderSet: (props: Parameters<typeof SetRow>[0]) => <SetRow key={`${exercise.key}-${props.index}-${props.log?.id ?? "new"}`} {...props} />,
  });

  return { cardProps, rest };
}
