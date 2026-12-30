"use client";

import { useState } from "react";
import { midSentence, plural, t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { AddButton, HeroInput, Icon, useConfirm } from "@/shared/ui";
import { useSetSwap, useSwaps } from "../application/use-workout";
import { newExercise, type DayPlan, type ExerciseDef } from "../domain/plan";
import { ExerciseEditSheet } from "./ExerciseEditSheet";

/** Un día de la rutina para editar: su nombre arriba y los ejercicios como lista. Tocar uno abre su ventana. */
export function DayEditor({ day, inset = false, onChange }: { day: DayPlan; inset?: boolean; onChange: (day: DayPlan) => void }) {
  const confirm = useConfirm();
  const { data: swaps = {} } = useSwaps();
  const setSwap = useSetSwap();
  const nameOf = (exercise: ExerciseDef) => swaps[exercise.key] ?? exercise.name;
  const [focus, setFocus] = useState(day.focus);
  // Si el nombre cambia desde afuera (por ejemplo, al cargar el ejemplo), el campo lo sigue.
  const [saved, setSaved] = useState(day.focus);
  if (saved !== day.focus) {
    setSaved(day.focus);
    setFocus(day.focus);
  }
  const [editing, setEditing] = useState<ExerciseDef | null>(null);
  const isNew = editing !== null && !day.exercises.some((e) => e.key === editing.key);

  const save = (exercise: ExerciseDef, replacement: string | null) => {
    if (replacement !== (swaps[exercise.key] ?? null)) setSwap.mutate({ exerciseKey: exercise.key, replacement });
    onChange({ ...day, exercises: isNew ? [...day.exercises, exercise] : day.exercises.map((e) => (e.key === exercise.key ? exercise : e)) });
    setEditing(null);
  };
  const remove = async (exercise: ExerciseDef) => {
    if (
      !(await confirm({
        title: t("Remove “{name}” from your routine?", { name: nameOf(exercise) }),
        message: t("What you've already logged won't be deleted."),
        confirmLabel: t("Remove"),
      }))
    )
      return;
    onChange({ ...day, exercises: day.exercises.filter((e) => e.key !== exercise.key) });
    setEditing(null);
  };

  return (
    <section aria-label={day.name} className={cn("overflow-hidden rounded-3xl", inset ? "bg-bg" : "bg-surface")}>
      <HeroInput
        label={t("Name for {day}", { day: midSentence(day.name) })}
        tone="gym"
        className="px-5 py-5"
        value={focus}
        onChange={setFocus}
        onBlur={() => {
          const next = focus.trim();
          if (next && next !== day.focus) onChange({ ...day, focus: next });
          else setFocus(day.focus);
        }}
      />
      <ol className="flex flex-col divide-y divide-line-soft px-4">
        {day.exercises.map((exercise, i) => (
          <li key={exercise.key}>
            <button type="button" aria-haspopup="dialog" onClick={() => setEditing(exercise)} className="flex min-h-16 w-full cursor-pointer items-center gap-3 py-2.5 text-left">
              <span aria-hidden="true" className="flex size-9 flex-none items-center justify-center rounded-full bg-gym-soft font-display text-base font-bold text-gym-ink">
                {i + 1}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-[15px] font-semibold break-words">{nameOf(exercise)}</span>
                <span className="text-sm text-muted">{describeSets(exercise)}</span>
              </span>
              <Icon name="edit" size={18} className="flex-none text-muted" />
            </button>
          </li>
        ))}
      </ol>
      <div className="p-3">
        <AddButton tone="gym" onClick={() => setEditing(newExercise())}>
          {t("Add exercise")}
        </AddButton>
      </div>
      <ExerciseEditSheet exercise={editing} name={editing ? nameOf(editing) : ""} isNew={isNew} onClose={() => setEditing(null)} onSave={save} onRemove={(e) => void remove(e)} />
    </section>
  );
}

/** "3 sets of 8–10 reps" */
function describeSets({ sets, min, max, measure }: ExerciseDef): string {
  const amount = min === max ? `${max}` : `${min}–${max}`;
  return plural(sets, "{count} set of {amount}", "{count} sets of {amount}", { amount: `${amount} ${measure === "seconds" ? t("sec") : t("reps")}` });
}
