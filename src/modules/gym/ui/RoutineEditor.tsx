"use client";

import { useState } from "react";
import { Button, Icon, useConfirm } from "@/shared/ui";
import { editExercise, newExercise, type DayPlan, type ExerciseDef } from "../domain/plan";

interface RoutineEditorProps {
  day: DayPlan;
  onChange: (day: DayPlan) => void;
  onUseExample: () => void;
  /** Sin esto no se muestra "Listo" (por ejemplo, dentro de la guía). */
  onDone?: () => void;
}

const inputClass = "h-11 min-w-0 rounded-xl border border-line bg-surface px-2.5 text-sm";

/** Editor de un día de la rutina: nombre del día y, por ejercicio, nombre, series y repeticiones. */
export function RoutineEditor({ day, onChange, onUseExample, onDone }: RoutineEditorProps) {
  const confirm = useConfirm();
  const [addedKey, setAddedKey] = useState<string | null>(null);
  const setExercise = (key: string, next: ExerciseDef) => onChange({ ...day, exercises: day.exercises.map((e) => (e.key === key ? next : e)) });

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[13px] text-muted">Changes save automatically. Each exercise keeps its weight history even if you rename it.</p>

      <label className="flex flex-col gap-1 text-[13px] font-semibold text-muted">
        Name for {day.name}
        <input
          key={`focus-${day.weekday}-${day.focus}`}
          defaultValue={day.focus}
          onBlur={(e) => {
            const focus = e.target.value.trim();
            if (focus && focus !== day.focus) onChange({ ...day, focus });
            else e.target.value = day.focus;
          }}
          className={`${inputClass} text-base font-semibold text-ink`}
        />
      </label>

      <ol className="flex flex-col gap-2 lg:grid lg:grid-cols-2 lg:items-start lg:gap-3">
        {day.exercises.map((exercise, i) => (
          <li key={exercise.key} className="flex flex-col gap-2.5 rounded-2xl bg-surface p-3">
            <div className="flex items-center gap-2">
              <span className="w-5 flex-none text-sm font-bold text-muted">{i + 1}.</span>
              <input
                key={`name-${exercise.name}`}
                aria-label={`Name of exercise ${i + 1}`}
                defaultValue={exercise.name}
                autoFocus={exercise.key === addedKey}
                onFocus={(e) => exercise.key === addedKey && e.target.select()}
                onBlur={(e) => {
                  const name = e.target.value.trim();
                  if (name && name !== exercise.name) setExercise(exercise.key, editExercise(exercise, { name }));
                  else e.target.value = exercise.name;
                }}
                className={`${inputClass} flex-1 font-semibold`}
              />
              <button
                type="button"
                aria-label={`Remove ${exercise.name}`}
                onClick={async () => {
                  if (!(await confirm({ title: `Remove “${exercise.name}” from your routine?`, message: "What you've already logged won't be deleted.", confirmLabel: "Remove" }))) return;
                  onChange({ ...day, exercises: day.exercises.filter((e) => e.key !== exercise.key) });
                }}
                className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-xl text-muted"
              >
                <Icon name="close" size={16} />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pl-7">
              <div className="flex items-center gap-2">
                <span className="text-[13px] text-muted">Sets</span>
                <Stepper value={exercise.sets} label={`sets of ${exercise.name}`} onChange={(sets) => setExercise(exercise.key, editExercise(exercise, { sets }))} />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[13px] text-muted">{exercise.measure === "seconds" ? "Seconds" : "Reps"}</span>
                <NumberInput value={exercise.min} label={`Minimum for ${exercise.name}`} onChange={(min) => setExercise(exercise.key, editExercise(exercise, { min }))} />
                <span className="text-muted">a</span>
                <NumberInput value={exercise.max} label={`Maximum for ${exercise.name}`} onChange={(max) => setExercise(exercise.key, editExercise(exercise, { max }))} />
              </div>
            </div>
          </li>
        ))}
      </ol>

      <Button
        variant="link"
        className="self-start"
        onClick={() => {
          const exercise = newExercise();
          setAddedKey(exercise.key);
          onChange({ ...day, exercises: [...day.exercises, exercise] });
        }}
      >
        + Agregar ejercicio
      </Button>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft pt-3">
        <Button
          variant="link"
          className="text-muted"
          onClick={async () => {
            if (
              !(await confirm({
                title: "Use the example routine?",
                message: "It replaces your days and exercises. Your weight history won't be deleted.",
                confirmLabel: "Use example",
                tone: "neutral",
              }))
            )
              return;
            onUseExample();
          }}
        >
          Use the example routine
        </Button>
        {onDone && (
          <Button variant="primary" onClick={onDone}>
            Done
          </Button>
        )}
      </div>
    </div>
  );
}

function Stepper({ value, label, onChange }: { value: number; label: string; onChange: (value: number) => void }) {
  const buttonClass = "flex size-10 cursor-pointer items-center justify-center rounded-xl border border-line text-lg font-semibold disabled:opacity-30";
  return (
    <span className="flex items-center gap-1.5">
      <button type="button" aria-label={`Fewer ${label}`} disabled={value <= 1} onClick={() => onChange(value - 1)} className={buttonClass}>
        −
      </button>
      <span className="w-6 text-center text-base font-bold" aria-live="polite">
        {value}
      </span>
      <button type="button" aria-label={`More ${label}`} disabled={value >= 10} onClick={() => onChange(value + 1)} className={buttonClass}>
        +
      </button>
    </span>
  );
}

function NumberInput({ value, label, onChange }: { value: number; label: string; onChange: (value: number) => void }) {
  return (
    <input
      key={value}
      aria-label={label}
      inputMode="numeric"
      defaultValue={value}
      onBlur={(e) => {
        const next = Number(e.target.value);
        if (Number.isInteger(next) && next >= 1 && next <= 300 && next !== value) onChange(next);
        else e.target.value = String(value);
      }}
      className="h-10 w-14 rounded-xl border border-line bg-surface px-2 text-center text-sm"
    />
  );
}
