"use client";

import { useState } from "react";
import type { useCountdown } from "@/shared/hooks/use-countdown";
import { cn } from "@/shared/lib/cn";
import { Icon, Sheet, type IconName } from "@/shared/ui";
import type { ExerciseDef } from "../domain/plan";
import { exerciseTips } from "../domain/tips";
import { formatKg, lastSessionKg, suggestWeight, type SetLog } from "../domain/workout";
import { Stepper } from "./Stepper";

type SetPatch = { kg?: number | null; reps?: number | null; done?: boolean };

interface ExerciseHeroProps {
  exercise: ExerciseDef;
  /** Nombre del que se hace: el original o su reemplazo. */
  name: string;
  replaced: boolean;
  sets: SetLog[];
  lastSession: SetLog[];
  rest: ReturnType<typeof useCountdown>;
  onSaveSet: (setIndex: number, patch: SetPatch) => void;
  onSwap: (replacement: string | null) => void;
}

/** El ejercicio que toca: sus series como círculos, kilos y repeticiones con − y +, y un solo botón para anotar. */
export function ExerciseHero({ exercise, name, replaced, sets, lastSession, rest, onSaveSet, onSwap }: ExerciseHeroProps) {
  const [panel, setPanel] = useState<"tips" | "swap" | null>(null);
  // Serie elegida a mano (para corregirla); null = la primera que falta.
  const [picked, setPicked] = useState<number | null>(null);
  const logOf = (index: number) => sets.find((s) => s.setIndex === index);
  const indexes = Array.from({ length: exercise.sets }, (_, i) => i + 1);
  const current = picked ?? indexes.find((i) => !logOf(i)?.done) ?? exercise.sets;
  const suggestion = suggestWeight(exercise, lastSession);
  const last = lastSessionKg(lastSession);
  // Arranca con lo anotado, si no con lo de la serie anterior y si no con lo sugerido.
  const previousKg = sets.filter((s) => s.done && s.kg !== null && s.setIndex < current).at(-1)?.kg;
  const tips = exerciseTips(name);
  const options = replaced ? [exercise.name, ...exercise.alternatives.filter((a) => a !== name)] : exercise.alternatives;

  const startKg = previousKg ?? suggestion?.kg ?? null;

  return (
    <section aria-label={name} className="flex animate-[step-forward_260ms_ease-out] flex-col gap-5 rounded-3xl bg-gym p-5 text-bg">
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-[28px] leading-tight font-bold break-words">{name}</h2>
        <div className="flex items-center justify-between gap-3">
          <p className="text-lg font-semibold">
            {exercise.min === exercise.max ? exercise.max : `${exercise.min}–${exercise.max}`} {exercise.measure === "seconds" ? "seg" : "reps"}
          </p>
          <div className="flex flex-none gap-2">
            <RoundButton icon="tip" label="Cómo hacerlo" onClick={() => setPanel("tips")} />
            {/* Un ejercicio agregado o renombrado a mano no tiene alternativas sugeridas. */}
            {options.length > 0 && <RoundButton icon="swap" label="Cambiar ejercicio" onClick={() => setPanel("swap")} />}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div role="group" aria-label="Series" className="flex flex-wrap gap-2">
          {indexes.map((index) => {
            const isDone = logOf(index)?.done ?? false;
            return (
              <button
                key={index}
                type="button"
                aria-pressed={index === current}
                aria-label={`Serie ${index}${isDone ? ", hecha" : ""}`}
                onClick={() => setPicked(index)}
                className={cn(
                  "flex size-11 cursor-pointer items-center justify-center rounded-full border-2 border-bg font-display text-lg font-bold transition-transform active:scale-85",
                  isDone ? "bg-bg text-gym" : index !== current && "border-bg/40",
                  index === current && "scale-110",
                )}
              >
                {isDone ? <Icon name="check" size={20} strokeWidth={3} className="animate-[bounce-in_320ms_ease-out]" /> : index}
              </button>
            );
          })}
        </div>
        {suggestion?.increase ? (
          <span className="flex-none animate-[bounce-in_420ms_ease-out] rounded-full bg-bg px-3 py-1.5 text-sm font-bold text-gym">↑ {formatKg(suggestion.kg)} kg</span>
        ) : (
          last !== null && <span className="flex-none text-sm font-semibold">Última: {formatKg(last)} kg</span>
        )}
      </div>

      <SetForm
        // Otra serie (o la misma recién anotada) arranca con sus propios valores; también al llegar el peso sugerido.
        key={`${current}-${String(logOf(current)?.done ?? false)}-${String(startKg === null)}`}
        index={current}
        log={logOf(current)}
        exercise={exercise}
        startKg={startKg}
        onSave={(patch) => {
          onSaveSet(current, patch);
          if (patch.done !== undefined) setPicked(null);
        }}
      />

      {rest.running && (
        <div role="status" className="relative flex min-h-12 animate-[fade-in_200ms_ease-out] items-center justify-between overflow-hidden rounded-xl bg-bg/20 pr-1.5 pl-4">
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 bg-bg/25 transition-[width] duration-1000 ease-linear"
            style={{ width: `${(rest.remaining / rest.total) * 100}%` }}
          />
          <span className="relative font-display text-xl font-bold tabular-nums">Descanso {rest.label}</span>
          <button type="button" onClick={rest.stop} className="relative min-h-10 cursor-pointer rounded-lg px-3 text-sm font-bold">
            Saltar
          </button>
        </div>
      )}

      <Sheet open={panel === "tips"} onClose={() => setPanel(null)} title={name}>
        {tips.muscles && <p className="mb-3 self-start rounded-xl bg-gym-soft px-3 py-2 text-sm font-semibold text-gym-ink">{tips.muscles}</p>}
        <ul className="flex list-disc flex-col gap-2 pl-5 text-[15px] text-ink">
          {tips.cues.map((cue) => (
            <li key={cue}>{cue}</li>
          ))}
        </ul>
      </Sheet>
      <Sheet open={panel === "swap"} onClose={() => setPanel(null)} title="Cambiar ejercicio">
        <div className="flex flex-col gap-2 text-ink">
          {options.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                onSwap(option === exercise.name ? null : option);
                setPanel(null);
              }}
              className="min-h-13 cursor-pointer rounded-2xl bg-bg px-4 text-left text-[15px] font-semibold transition-transform active:scale-[0.98]"
            >
              {option}
            </button>
          ))}
          <p className="text-[13px] text-muted">Queda para la próxima, con sus propios pesos.</p>
        </div>
      </Sheet>
    </section>
  );
}

interface SetFormProps {
  index: number;
  log: SetLog | undefined;
  exercise: ExerciseDef;
  startKg: number | null;
  onSave: (patch: SetPatch) => void;
}

function SetForm({ index, log, exercise, startKg, onSave }: SetFormProps) {
  const [kg, setKg] = useState<number | null>(log?.kg ?? startKg);
  const [reps, setReps] = useState<number | null>(log?.reps ?? exercise.max);
  const done = log?.done ?? false;
  const withKg = exercise.measure === "reps";
  // Corregir una serie ya hecha se guarda al instante; una nueva, al anotarla.
  const change = (patch: { kg?: number | null; reps?: number | null }) => {
    if (patch.kg !== undefined) setKg(patch.kg);
    if (patch.reps !== undefined) setReps(patch.reps);
    if (done) onSave({ kg: withKg ? kg : null, reps, ...patch });
  };

  return (
    <>
      <div className={cn("grid gap-2", withKg && "grid-cols-2")}>
        {withKg && <Stepper label="kg" name={`Kilos, serie ${index}`} value={kg} step={exercise.increment || 1} onChange={(value) => change({ kg: value })} />}
        <Stepper
          label={exercise.measure === "seconds" ? "seg" : "reps"}
          name={`${exercise.measure === "seconds" ? "Segundos" : "Reps"}, serie ${index}`}
          value={reps}
          step={exercise.measure === "seconds" ? 5 : 1}
          onChange={(value) => change({ reps: value === null ? null : Math.round(value) })}
        />
      </div>
      <button
        type="button"
        onClick={() => onSave(done ? { done: false } : { kg: withKg ? kg : null, reps, done: true })}
        className={cn(
          "min-h-14 cursor-pointer rounded-2xl border-2 border-bg text-lg font-bold transition-transform duration-150 active:scale-[0.97]",
          done ? "bg-transparent" : "bg-bg text-ink",
        )}
      >
        {done ? `Deshacer serie ${index}` : `Terminar serie ${index}`}
      </button>
    </>
  );
}

function RoundButton({ icon, label, onClick }: { icon: IconName; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-haspopup="dialog"
      onClick={onClick}
      className="flex size-11 cursor-pointer items-center justify-center rounded-full bg-bg/20 transition-transform active:scale-90"
    >
      <Icon name={icon} size={20} />
    </button>
  );
}
