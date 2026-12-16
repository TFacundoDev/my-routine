"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { Button, CheckButton, Disclosure, Icon } from "@/shared/ui";
import { describeScheme, type ExerciseDef } from "../domain/plan";
import { exerciseTips } from "../domain/tips";
import { describeLastSession, formatKg, isExerciseComplete, suggestWeight, type SetLog } from "../domain/workout";

interface ExerciseCardProps {
  number: number;
  exercise: ExerciseDef;
  replacement: string | undefined;
  sets: SetLog[];
  lastSession: SetLog[];
  open: boolean;
  onToggle: () => void;
  onSaveSet: (setIndex: number, patch: { kg?: number | null; reps?: number | null; done?: boolean }) => void;
  onSwap: (replacement: string | null) => void;
  /** Marca o desmarca todas las series de una vez, desde la casilla de la lista. */
  onToggleComplete: (done: boolean) => void;
  /** "card": desplegable (celular). "panel": siempre abierto, en el panel de la derecha (compu). */
  variant?: "card" | "panel";
  renderSet: (props: {
    index: number;
    log: SetLog | undefined;
    suggestedKg: number | null;
    repsPlaceholder: string;
    showKg: boolean;
    onSave: (patch: { kg?: number | null; reps?: number | null; done?: boolean }) => void;
  }) => ReactNode;
}

export function ExerciseCard({ number, exercise, replacement, sets, lastSession, open, onToggle, onSaveSet, onSwap, onToggleComplete, renderSet, variant = "card" }: ExerciseCardProps) {
  const [swapOpen, setSwapOpen] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);
  const tips = exerciseTips(replacement ?? exercise.name);
  const complete = isExerciseComplete(exercise, sets);
  const unit = exercise.measure === "seconds" ? "s" : "reps";
  // La última sesión ya viene filtrada por el ejercicio que se hace ahora (original o reemplazo).
  const suggestion = suggestWeight(exercise, lastSession);
  const last = describeLastSession(lastSession, unit);
  const showKg = exercise.measure === "reps";
  const options = replacement ? [exercise.name, ...exercise.alternatives.filter((a) => a !== replacement)] : exercise.alternatives;

  const check = (
    <CheckButton
      checked={complete}
      label={`${complete ? "Desmarcar" : "Marcar"} ${replacement ?? exercise.name}`}
      onToggle={() => onToggleComplete(!complete)}
    />
  );

  const body = (
      <div className="flex flex-col gap-2">
        {last && (
          <p className="text-[13px] text-muted">
            Última vez: {last}
            {suggestion?.increase && <strong className="ml-1 text-ink"> · Hoy subí a {formatKg(suggestion.kg)} kg</strong>}
          </p>
        )}
        <div className="grid grid-cols-[40px_minmax(0,1fr)_minmax(0,1fr)_48px] gap-2 text-xs font-semibold text-muted">
          <span className="text-center">Serie</span>
          <span>{showKg ? "Kg" : ""}</span>
          <span>{exercise.measure === "seconds" ? "Segundos" : "Reps"}</span>
          <span />
        </div>
        {Array.from({ length: exercise.sets }, (_, i) => i + 1).map((index) =>
          renderSet({
            index,
            log: sets.find((s) => s.setIndex === index),
            suggestedKg: suggestion?.kg ?? null,
            repsPlaceholder: String(exercise.max),
            showKg,
            onSave: (patch) => onSaveSet(index, patch),
          }),
        )}
        {replacement && (
          <div className="flex items-center justify-between gap-2 rounded-xl bg-warn-soft py-1 pl-3 pr-1 text-[13px] text-warn-ink">
            <span>En lugar de {exercise.name.toLowerCase()}, también las próximas veces</span>
            <Button variant="ghost" className="whitespace-nowrap text-accent" onClick={() => onSwap(null)}>
              Volver al original
            </Button>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <Button className="gap-1.5" aria-expanded={tipsOpen} onClick={() => setTipsOpen((v) => !v)}>
            <Icon name="tip" size={16} />
            Cómo hacerlo
          </Button>
          {/* Un ejercicio agregado o renombrado a mano no tiene alternativas sugeridas. */}
          {options.length > 0 && (
            <Button aria-expanded={swapOpen} onClick={() => setSwapOpen((v) => !v)}>
              Cambiar ejercicio
            </Button>
          )}
        </div>
        {tipsOpen && (
          <div className="flex flex-col gap-1.5 rounded-xl bg-bg px-3 py-2.5">
            {tips.muscles && <p className="text-[13px] font-semibold">Trabaja: {tips.muscles}</p>}
            <ul className="flex list-disc flex-col gap-1 pl-4 text-[13px] text-muted">
              {tips.cues.map((cue) => (
                <li key={cue}>{cue}</li>
              ))}
            </ul>
          </div>
        )}
        {swapOpen && options.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <p className="text-xs text-muted">
              Trabajan el mismo músculo. El cambio queda guardado para las próximas veces y lleva su propio registro de peso.
            </p>
            {options.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => {
                  onSwap(name === exercise.name ? null : name);
                  setSwapOpen(false);
                }}
                className="flex min-h-12 cursor-pointer items-center justify-between rounded-xl border border-line bg-bg px-3 text-left text-sm"
              >
                <span>{name}</span>
                <span className="text-[13px] font-semibold text-accent">Usar</span>
              </button>
            ))}
          </div>
        )}
      </div>
  );

  if (variant === "panel") {
    return (
      <section aria-labelledby={`exercise-${exercise.key}`} className="flex flex-col gap-3 rounded-2xl bg-surface p-5">
        <div className="flex items-center gap-3">
          {check}
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 id={`exercise-${exercise.key}`} className={cn("font-display text-xl font-bold", complete && "text-muted line-through")}>
              {number}. {replacement ?? exercise.name}
            </h2>
            <span className="text-[13px] text-muted">{describeScheme(exercise)}</span>
          </div>
        </div>
        <div className="max-w-xl">{body}</div>
      </section>
    );
  }

  return (
    <Disclosure
      open={open}
      onToggle={onToggle}
      highlighted={open}
      leading={check}
      header={
        <span className="flex items-center gap-3">
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className={cn("text-[15px] font-semibold", complete && "text-muted line-through")}>
              {number}. {replacement ?? exercise.name}
            </span>
            <span className="text-[13px] text-muted">
              {describeScheme(exercise)}
              {complete && <span className="sr-only"> · completo</span>}
            </span>
          </span>
        </span>
      }
    >
      {body}
    </Disclosure>
  );
}
