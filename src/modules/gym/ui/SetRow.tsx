"use client";

import { useState } from "react";
import { CheckButton } from "@/shared/ui";
import { formatKg, type SetLog } from "../domain/workout";

interface SetRowProps {
  index: number;
  log: SetLog | undefined;
  suggestedKg: number | null;
  repsPlaceholder: string;
  showKg: boolean;
  onSave: (patch: { kg?: number | null; reps?: number | null; done?: boolean }) => void;
}

const parseNumber = (raw: string): number | null => {
  const value = Number(raw.replace(",", "."));
  return raw.trim() === "" || Number.isNaN(value) || value < 0 ? null : value;
};

export function SetRow({ index, log, suggestedKg, repsPlaceholder, showKg, onSave }: SetRowProps) {
  const initialKg = log?.kg ?? suggestedKg;
  const [kg, setKg] = useState(initialKg === null || initialKg === undefined ? "" : formatKg(initialKg));
  const [reps, setReps] = useState(log?.reps === null || log?.reps === undefined ? "" : String(log.reps));
  const done = log?.done ?? false;

  const commit = () => onSave({ kg: showKg ? parseNumber(kg) : null, reps: parseNumber(reps) });

  return (
    <div className="grid grid-cols-[40px_minmax(0,1fr)_minmax(0,1fr)_48px] items-center gap-2">
      <span className="text-center text-[15px] font-semibold">{index}</span>
      {showKg ? (
        <input
          aria-label={`Kilos serie ${index}`}
          inputMode="decimal"
          placeholder="kg"
          value={kg}
          onChange={(e) => setKg(e.target.value)}
          onBlur={commit}
          className="h-12 min-w-0 rounded-xl border border-line bg-surface px-2.5 text-[17px] font-semibold"
        />
      ) : (
        <span className="text-sm text-muted">Peso corporal</span>
      )}
      <input
        aria-label={`Repeticiones serie ${index}`}
        inputMode="numeric"
        placeholder={repsPlaceholder}
        value={reps}
        onChange={(e) => setReps(e.target.value)}
        onBlur={commit}
        className="h-12 min-w-0 rounded-xl border border-line bg-surface px-2.5 text-[17px] font-semibold"
      />
      <CheckButton
        size="lg"
        checked={done}
        label={done ? `Desmarcar serie ${index}` : `Marcar serie ${index} hecha`}
        onToggle={() => {
          const repsValue = parseNumber(reps) ?? (done ? null : parseNumber(repsPlaceholder));
          if (!done && reps === "" && repsValue !== null) setReps(String(repsValue));
          onSave({ kg: showKg ? parseNumber(kg) : null, reps: repsValue, done: !done });
        }}
      />
    </div>
  );
}
