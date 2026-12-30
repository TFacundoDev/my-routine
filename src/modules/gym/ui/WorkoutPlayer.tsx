"use client";

import { useState } from "react";
import { useSettings } from "@/modules/settings";
import { useCountdown } from "@/shared/hooks/use-countdown";
import { LOCALE, t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Button, Cells, CheckButton, Confetti, Icon } from "@/shared/ui";
import { useDaySets, useLastSessions, useRoutine, useSaveRoutine, useSaveSet, useSwaps } from "../application/use-workout";
import type { DayPlan, ExerciseDef } from "../domain/plan";
import { doneSets, isExerciseComplete, trainingVolume } from "../domain/workout";
import { DayEditor } from "./DayEditor";
import { ExerciseHero } from "./ExerciseHero";

/**
 * El entrenamiento, un ejercicio a la vez: arriba el que toca, en grande; abajo todos los del día.
 * Al terminar uno pasa solo al siguiente. Lo usan Gym y el bloque de gym de Hoy (`inset`, sobre una ventana).
 */
export function WorkoutPlayer({ date, plan, inset = false }: { date: string; plan: DayPlan; inset?: boolean }) {
  const { data: sets } = useDaySets(date);
  const { data: swaps } = useSwaps();
  const { data: lastSessions = {} } = useLastSessions(date, plan, swaps ?? {});
  const { data: settings } = useSettings();
  const saveSet = useSaveSet();
  const routine = useRoutine();
  const saveRoutine = useSaveRoutine();
  const [editing, setEditing] = useState(false);
  const rest = useCountdown();
  // Ejercicio elegido a mano; null = el primero que falta.
  const [picked, setPicked] = useState<string | null>(null);
  // El papel picado es solo por terminarlo ahora, no por abrir un entrenamiento ya hecho.
  const [celebrate, setCelebrate] = useState(false);
  if (!sets) return null;

  const setsOf = (exercise: ExerciseDef) => sets.filter((s) => s.exerciseKey === exercise.key);
  const complete = (exercise: ExerciseDef) => isExerciseComplete(exercise, sets);
  const pending = plan.exercises.filter((e) => !complete(e));
  const current = plan.exercises.find((e) => e.key === picked) ?? pending[0];
  const nameOf = (exercise: ExerciseDef) => swaps?.[exercise.key] ?? exercise.name;
  const done = plan.exercises.length - pending.length;

  const save = (exercise: ExerciseDef, setIndex: number, patch: { kg?: number | null; reps?: number | null; done?: boolean }) => {
    saveSet.mutate({ date, exerciseKey: exercise.key, setIndex, patch: { ...patch, performedAs: swaps?.[exercise.key] ?? null } });
    if (!patch.done) return;
    // ¿Con esta serie se termina el ejercicio? Entonces sigue el próximo.
    if (doneSets(exercise, setsOf(exercise)) + 1 >= exercise.sets) {
      setPicked(null);
      if (pending.length === 1) {
        setCelebrate(true);
        return;
      }
    }
    rest.start(settings?.goals.restSeconds ?? 90);
  };

  const toggleAll = (exercise: ExerciseDef, mark: boolean) => {
    // Marca todas las series de una vez. Lo que ya cargaste (kg, reps) se mantiene.
    for (let setIndex = 1; setIndex <= exercise.sets; setIndex++) {
      saveSet.mutate({ date, exerciseKey: exercise.key, setIndex, patch: { done: mark, performedAs: swaps?.[exercise.key] ?? null } });
    }
    setPicked(null);
    if (mark && pending.length === 1 && pending[0]?.key === exercise.key) setCelebrate(true);
  };

  return (
    <div className={cn("flex flex-col gap-4", !inset && "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-6")}>
      {current ? (
        <ExerciseHero
          key={current.key}
          exercise={current}
          name={nameOf(current)}
          sets={setsOf(current)}
          lastSession={lastSessions[current.key] ?? []}
          rest={rest}
          onSaveSet={(setIndex, patch) => save(current, setIndex, patch)}
        />
      ) : (
        <section aria-label={t("Workout done")} className="relative flex min-h-64 flex-col items-center justify-center gap-3 rounded-3xl bg-gym p-6 text-center text-bg">
          {celebrate && <Confetti />}
          <span className="flex size-16 animate-[bounce-in_420ms_ease-out] items-center justify-center rounded-full bg-bg text-gym">
            <Icon name="check" size={34} strokeWidth={3} />
          </span>
          <p className="font-display text-3xl font-bold">{t("Workout done")}</p>
          {trainingVolume(sets) > 0 && <p className="text-base font-semibold">{t("{kg} kg lifted", { kg: Math.round(trainingVolume(sets)).toLocaleString(LOCALE) })}</p>}
        </section>
      )}

      <div className="flex flex-col gap-3">
        <div className={cn("text-ink")}>
          <Cells
            cells={plan.exercises.map((e) => ({ key: e.key, tone: "gym", fill: doneSets(e, setsOf(e)) / e.sets }))}
            value={done}
            max={plan.exercises.length}
            label={t("Exercises done")}
          />
        </div>
        {editing && routine ? (
          <DayEditor day={plan} inset={inset} onChange={(next) => saveRoutine.mutate(routine.map((d) => (d.weekday === next.weekday ? next : d)))} />
        ) : (
          <ul className={cn("flex flex-col gap-1 rounded-3xl p-2", inset ? "bg-bg" : "bg-surface")}>
            {plan.exercises.map((exercise) => {
              const isDone = complete(exercise);
              const active = exercise.key === current?.key;
              return (
                <li key={exercise.key} className={cn("flex items-center gap-3 rounded-2xl p-1.5 transition-colors", active && "bg-gym-soft text-gym-ink")}>
                  <CheckButton
                    checked={isDone}
                    tone="gym"
                    label={isDone ? t("Unmark {name}", { name: nameOf(exercise) }) : t("Mark {name}", { name: nameOf(exercise) })}
                    onToggle={() => toggleAll(exercise, !isDone)}
                  />
                  <button
                    type="button"
                    aria-current={active ? "true" : undefined}
                    onClick={() => setPicked(exercise.key)}
                    className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center justify-between gap-3 pr-2 text-left"
                  >
                    <span className={cn("min-w-0 text-[15px] font-semibold", isDone && !active && "text-muted")}>{nameOf(exercise)}</span>
                    <span className={cn("flex-none text-[13px] tabular-nums", !active && "text-muted")}>
                      {doneSets(exercise, setsOf(exercise))}/{exercise.sets}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <Button variant={editing ? "gym" : "link"} className={cn("self-start", !editing && "text-muted")} onClick={() => setEditing((e) => !e)}>
          {!editing && <Icon name="edit" size={16} />}
          {editing ? t("Done") : t("Edit exercises")}
        </Button>
      </div>
    </div>
  );
}
