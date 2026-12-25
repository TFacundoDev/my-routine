"use client";

import { useState } from "react";
import { Button } from "@/shared/ui";
import { resolvePlanForDate, useDaySets, useRoutine } from "../application/use-workout";
import type { DayPlan } from "../domain/plan";
import { ExerciseCard } from "./ExerciseCard";
import { useExerciseCards } from "./use-exercise-cards";

/** El entrenamiento del día dentro del bloque de Hoy: se marcan los ejercicios y se anotan las series ahí mismo. */
export function WorkoutToday({ date }: { date: string }) {
  const { data: sets } = useDaySets(date);
  const routine = useRoutine();
  if (!sets || !routine) return null;
  const plan = resolvePlanForDate(date, sets, routine);
  if (!plan) return <p className="text-sm text-muted">{routine.length === 0 ? "Todavía no armaste tu rutina de gym." : "Hoy no te toca entrenar."}</p>;
  if (plan.exercises.length === 0) return <p className="text-sm text-muted">Este día no tiene ejercicios.</p>;
  return <Exercises date={date} plan={plan} />;
}

function Exercises({ date, plan }: { date: string; plan: DayPlan }) {
  const { cardProps, rest } = useExerciseCards(date, plan);
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-[15px] font-semibold">{plan.focus}</h3>
      {plan.exercises.map((exercise, i) => (
        <ExerciseCard key={exercise.key} {...cardProps(exercise, i)} open={open === i} onToggle={() => setOpen((c) => (c === i ? null : i))} />
      ))}
      {rest.running && (
        <div role="status" className="sticky -bottom-6 z-10 sm:-bottom-4 flex items-center justify-between gap-2.5 rounded-2xl bg-inverse py-2 pr-2 pl-4 text-inverse-ink shadow-lg">
          <span className="flex items-baseline gap-2.5">
            <span className="text-[13px] opacity-75">Descanso</span>
            <span className="font-display text-[26px] font-bold tabular-nums">{rest.label}</span>
          </span>
          <Button variant="ghost" className="text-inverse-ink" onClick={rest.stop}>
            Saltar
          </Button>
        </div>
      )}
    </section>
  );
}
