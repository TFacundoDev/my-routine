"use client";

import { useState } from "react";
import { LOCALE, t } from "@/shared/i18n";
import { cn } from "../lib/cn";
import { Icon } from "./Icon";

interface StepperProps {
  /** Unidad que se ve debajo del número. */
  label: string;
  /** Qué es, para los lectores de pantalla. */
  name: string;
  value: number | null;
  step: number;
  min?: number;
  max?: number;
  onChange: (value: number | null) => void;
  format?: (value: number) => string;
  /** Fondo, según dónde va: sobre una tarjeta de color o sobre una ventana. */
  className?: string;
}

const parse = (raw: string): number | null => {
  const value = Number(raw.replace(",", "."));
  return raw.trim() === "" || Number.isNaN(value) || value < 0 ? null : value;
};

/** Con la coma o el punto del idioma elegido. */
const localNumber = (value: number) => value.toLocaleString(LOCALE, { useGrouping: false });

/** Un número con − y +, que también se puede escribir. */
export function Stepper({ label, name, value, step, min = 0, max = Infinity, onChange, format = localNumber, className = "bg-bg" }: StepperProps) {
  // Mientras se escribe se guarda el texto tal cual ("2," todavía no es un número).
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (next: number) => Math.min(max, Math.max(min, Math.round(next * 100) / 100));
  const move = (direction: 1 | -1) => {
    setDraft(null);
    onChange(clamp((value ?? 0) + direction * step));
  };
  const button = "flex h-full w-10 flex-none cursor-pointer items-center justify-center transition-transform active:scale-75 disabled:cursor-default disabled:opacity-30";
  return (
    <div className={cn("flex h-18 items-center rounded-2xl has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-current", className)}>
      <button type="button" aria-label={t("Less {unit}", { unit: label })} disabled={value !== null && value <= min} onClick={() => move(-1)} className={button}>
        <Icon name="minus" size={20} strokeWidth={3} />
      </button>
      <label className="flex min-w-0 flex-1 flex-col items-center">
        <input
          aria-label={name}
          inputMode="decimal"
          placeholder="–"
          value={draft ?? (value === null ? "" : format(value))}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => {
            if (draft !== null) {
              const next = parse(draft);
              onChange(next === null ? null : clamp(next));
            }
            setDraft(null);
          }}
          className="w-full min-w-0 bg-transparent text-center font-display !text-[26px] leading-none font-bold outline-none placeholder:text-current/60"
        />
        <span aria-hidden="true" className="text-[13px] font-semibold whitespace-nowrap">
          {label}
        </span>
      </label>
      <button type="button" aria-label={t("More {unit}", { unit: label })} disabled={value !== null && value >= max} onClick={() => move(1)} className={button}>
        <Icon name="plus" size={20} strokeWidth={3} />
      </button>
    </div>
  );
}
