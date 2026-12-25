"use client";

import { useState } from "react";
import { Icon } from "@/shared/ui";
import { formatKg } from "../domain/workout";

interface StepperProps {
  /** Unidad que se ve debajo del número. */
  label: string;
  /** Qué es, para los lectores de pantalla. */
  name: string;
  value: number | null;
  step: number;
  onChange: (value: number | null) => void;
}

const parse = (raw: string): number | null => {
  const value = Number(raw.replace(",", "."));
  return raw.trim() === "" || Number.isNaN(value) || value < 0 ? null : value;
};

/** Un número con − y +, que también se puede escribir. */
export function Stepper({ label, name, value, step, onChange }: StepperProps) {
  // Mientras se escribe se guarda el texto tal cual ("2," todavía no es un número).
  const [draft, setDraft] = useState<string | null>(null);
  const move = (direction: 1 | -1) => {
    setDraft(null);
    onChange(Math.max(0, (value ?? 0) + direction * step));
  };
  const button = "flex h-full w-10 flex-none cursor-pointer items-center justify-center transition-transform active:scale-75";
  return (
    <div className="flex h-18 items-center rounded-2xl bg-bg/20">
      <button type="button" aria-label={`Menos ${label}`} onClick={() => move(-1)} className={button}>
        <Icon name="minus" size={20} strokeWidth={3} />
      </button>
      <label className="flex min-w-0 flex-1 flex-col items-center">
        <input
          aria-label={name}
          inputMode="decimal"
          placeholder="–"
          value={draft ?? (value === null ? "" : formatKg(value))}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => {
            if (draft !== null) onChange(parse(draft));
            setDraft(null);
          }}
          className="w-full min-w-0 bg-transparent text-center font-display !text-[26px] leading-none font-bold outline-none placeholder:text-current/60"
        />
        <span aria-hidden="true" className="text-[13px] font-semibold">
          {label}
        </span>
      </label>
      <button type="button" aria-label={`Más ${label}`} onClick={() => move(1)} className={button}>
        <Icon name="plus" size={20} strokeWidth={3} />
      </button>
    </div>
  );
}
