"use client";

import { useState } from "react";
import { t } from "@/shared/i18n";
import { HeroInput, Sheet, SheetActions, Stepper } from "@/shared/ui";
import { changeExerciseName, editExercise, exerciseOptions, type ExerciseDef } from "../domain/plan";

interface ExerciseEditSheetProps {
  exercise: ExerciseDef | null;
  /** El que se hace ahora: el de la rutina o su reemplazo. */
  name: string;
  /** Todavía no está en la rutina: arranca vacío y sin el tacho. */
  isNew: boolean;
  onClose: () => void;
  onSave: (exercise: ExerciseDef, replacement: string | null) => void;
  onRemove: (exercise: ExerciseDef) => void;
}

/** Editar un ejercicio de la rutina: el nombre en grande, y series y repeticiones con − y +. */
export function ExerciseEditSheet({ exercise, name, isNew, onClose, onSave, onRemove }: ExerciseEditSheetProps) {
  return (
    <Sheet open={exercise !== null} onClose={onClose} title={isNew ? t("New exercise") : t("Edit exercise")} focusField={isNew}>
      {exercise && <ExerciseForm key={exercise.key} exercise={exercise} current={name} isNew={isNew} onSave={onSave} onRemove={onRemove} />}
    </Sheet>
  );
}

function ExerciseForm({ exercise, current, isNew, onSave, onRemove }: Pick<ExerciseEditSheetProps, "isNew" | "onSave" | "onRemove"> & { exercise: ExerciseDef; current: string }) {
  const [name, setName] = useState(isNew ? "" : current);
  const [draft, setDraft] = useState(exercise);
  const change = (patch: Partial<Pick<ExerciseDef, "sets" | "min" | "max">>) => setDraft((d) => editExercise(d, patch));
  // Un ejercicio agregado o renombrado a mano no tiene parecidos.
  const options = isNew ? [] : exerciseOptions(exercise, name.trim()).filter(() => exercise.alternatives.length > 0);
  const seconds = draft.measure === "seconds";
  const amount = (value: number | null) => Math.max(1, Math.round(value ?? 1));
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        const next = changeExerciseName(draft, name.trim(), isNew ? "" : current);
        onSave(next.exercise, next.replacement);
      }}
    >
      <HeroInput label={t("Exercise name")} placeholder={t("Name")} tone="gym" value={name} onChange={setName} />
      <div className="flex flex-col gap-2">
        <Stepper label={draft.sets === 1 ? t("set") : t("sets")} name={t("Sets")} value={draft.sets} step={1} min={1} max={10} onChange={(v) => change({ sets: amount(v) })} />
        <div className="grid grid-cols-2 gap-2">
          <Stepper
            label={seconds ? t("min sec") : t("min reps")}
            name={t("Minimum")}
            value={draft.min}
            step={seconds ? 5 : 1}
            min={1}
            max={300}
            onChange={(v) => change({ min: amount(v) })}
          />
          <Stepper
            label={seconds ? t("max sec") : t("max reps")}
            name={t("Maximum")}
            value={draft.max}
            step={seconds ? 5 : 1}
            min={1}
            max={300}
            onChange={(v) => change({ max: amount(v) })}
          />
        </div>
      </div>
      {options.length > 0 && (
        <section aria-labelledby="replace-with" className="flex flex-col gap-2">
          <h3 id="replace-with" className="text-[15px] font-semibold">
            {t("Replace with")}
          </h3>
          <ul className="flex flex-wrap gap-2">
            {options.map((option) => (
              <li key={option}>
                <button
                  type="button"
                  onClick={() => setName(option)}
                  className="flex min-h-11 cursor-pointer flex-col items-start justify-center rounded-xl bg-gym-soft px-3 py-1.5 text-left text-[15px] font-semibold text-gym-ink transition-transform active:scale-95"
                >
                  {option}
                  {option === exercise.name && <span className="text-[13px] font-normal">{t("The one in your routine")}</span>}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <SheetActions
        saveLabel={isNew ? t("Add") : t("Save")}
        disabled={!name.trim()}
        onDelete={isNew ? undefined : () => onRemove(exercise)}
        deleteLabel={t("Remove {name}", { name: current })}
      />
    </form>
  );
}
