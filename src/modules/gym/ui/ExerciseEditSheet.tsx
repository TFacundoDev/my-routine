"use client";

import { useState } from "react";
import { HeroInput, Sheet, SheetActions, Stepper } from "@/shared/ui";
import { editExercise, type ExerciseDef } from "../domain/plan";

interface ExerciseEditSheetProps {
  exercise: ExerciseDef | null;
  /** Todavía no está en la rutina: arranca vacío y sin el tacho. */
  isNew: boolean;
  onClose: () => void;
  onSave: (exercise: ExerciseDef) => void;
  onRemove: (exercise: ExerciseDef) => void;
}

/** Editar un ejercicio de la rutina: el nombre en grande, y series y repeticiones con − y +. */
export function ExerciseEditSheet({ exercise, isNew, onClose, onSave, onRemove }: ExerciseEditSheetProps) {
  return (
    <Sheet open={exercise !== null} onClose={onClose} title={isNew ? "Ejercicio nuevo" : "Editar ejercicio"} focusField={isNew}>
      {exercise && <ExerciseForm key={exercise.key} exercise={exercise} isNew={isNew} onSave={onSave} onRemove={onRemove} />}
    </Sheet>
  );
}

const spanish = { less: "Menos", more: "Más" };

function ExerciseForm({ exercise, isNew, onSave, onRemove }: Pick<ExerciseEditSheetProps, "isNew" | "onSave" | "onRemove"> & { exercise: ExerciseDef }) {
  const [name, setName] = useState(isNew ? "" : exercise.name);
  const [draft, setDraft] = useState(exercise);
  const change = (patch: Partial<Pick<ExerciseDef, "sets" | "min" | "max">>) => setDraft((d) => editExercise(d, patch));
  const seconds = draft.measure === "seconds";
  const amount = (value: number | null) => Math.max(1, Math.round(value ?? 1));
  return (
    <form
      lang="es"
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) onSave(editExercise(draft, { name: name.trim() }));
      }}
    >
      <HeroInput label="Nombre del ejercicio" placeholder="Nombre" tone="gym" value={name} onChange={setName} />
      <div className="flex flex-col gap-2">
        <Stepper
          {...spanish}
          label={draft.sets === 1 ? "serie" : "series"}
          name="Series"
          value={draft.sets}
          step={1}
          min={1}
          max={10}
          onChange={(v) => change({ sets: amount(v) })}
        />
        <div className="grid grid-cols-2 gap-2">
          <Stepper
            {...spanish}
            label={seconds ? "seg mín." : "reps mín."}
            name="Mínimo"
            value={draft.min}
            step={seconds ? 5 : 1}
            min={1}
            max={300}
            onChange={(v) => change({ min: amount(v) })}
          />
          <Stepper
            {...spanish}
            label={seconds ? "seg máx." : "reps máx."}
            name="Máximo"
            value={draft.max}
            step={seconds ? 5 : 1}
            min={1}
            max={300}
            onChange={(v) => change({ max: amount(v) })}
          />
        </div>
      </div>
      <SheetActions
        saveLabel={isNew ? "Agregar" : "Guardar"}
        disabled={!name.trim()}
        onDelete={isNew ? undefined : () => onRemove(exercise)}
        deleteLabel={`Quitar ${exercise.name}`}
      />
    </form>
  );
}
