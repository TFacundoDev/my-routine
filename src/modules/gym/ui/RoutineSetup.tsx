"use client";

import { useState } from "react";
import { cn } from "@/shared/lib/cn";
import { Button, ChipGroup, useConfirm } from "@/shared/ui";
import { useExampleRoutine, useRoutine, useSaveRoutine } from "../application/use-workout";
import { TRAINING_WEEKDAYS, trainingDay } from "../domain/plan";
import { RoutineEditor } from "./RoutineEditor";

interface RoutineSetupProps {
  /** Día que se muestra primero (por ejemplo, el de hoy). */
  initialWeekday?: number;
  /** Si se pasa, aparece el botón "Listo" para salir de la edición. */
  onDone?: () => void;
}

/**
 * Armar la rutina: qué días se entrena y los ejercicios de cada día.
 * Se usa en Gym (Editar rutina) y en la guía de primer uso.
 */
export function RoutineSetup({ initialWeekday, onDone }: RoutineSetupProps) {
  const confirm = useConfirm();
  const routine = useRoutine();
  const saveRoutine = useSaveRoutine();
  const exampleRoutine = useExampleRoutine();
  const [weekdayChoice, setWeekdayChoice] = useState<number | null>(initialWeekday ?? null);
  if (!routine) return <p className="text-sm text-muted">Cargando…</p>;
  const days = routine;
  const day = days.find((d) => d.weekday === weekdayChoice) ?? days[0];

  const toggleDay = async (weekday: number) => {
    const existing = days.find((d) => d.weekday === weekday);
    if (existing) {
      const message = existing.exercises.length > 0 ? `Se quitan sus ${existing.exercises.length} ejercicios de la rutina. Tu historial no se borra.` : undefined;
      if (!(await confirm({ title: `¿Dejar de entrenar el ${existing.name.toLowerCase()}?`, message, confirmLabel: "Quitar día", cancelLabel: "Cancelar" }))) return;
      saveRoutine.mutate(days.filter((d) => d.weekday !== weekday));
    } else {
      saveRoutine.mutate([...days, trainingDay(weekday)].sort((a, b) => a.weekday - b.weekday));
      setWeekdayChoice(weekday);
    }
  };

  return (
    <div lang="es" className="flex flex-col gap-3">
      <section aria-label="Días de entrenamiento" className="flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-muted">¿Qué días entrenás?</span>
        <div className="grid grid-cols-5 gap-1.5">
          {TRAINING_WEEKDAYS.map((d) => {
            const active = days.some((x) => x.weekday === d.weekday);
            return (
              <button
                key={d.weekday}
                type="button"
                aria-pressed={active}
                onClick={() => toggleDay(d.weekday)}
                className={cn(
                  "min-h-11 cursor-pointer rounded-xl border text-sm font-semibold",
                  active ? "border-ink bg-inverse text-inverse-ink" : "border-dashed border-line bg-surface text-muted",
                )}
              >
                {d.label}
              </button>
            );
          })}
        </div>
      </section>

      {days.length === 0 || !day ? (
        <div className="flex flex-col gap-2">
          <p className="text-[13px] text-muted">Tocá los días en los que vas al gym. Después elegís cada día y le agregás los ejercicios.</p>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button variant="link" className="self-start" onClick={() => exampleRoutine.mutate()}>
              Usar una rutina de ejemplo
            </Button>
            {onDone && (
              <Button variant="primary" onClick={onDone}>
                Listo
              </Button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-1.5 border-t border-line-soft pt-3">
            <span className="text-[13px] font-semibold text-muted">Ejercicios de cada día: elegí cuál editar</span>
            <ChipGroup label="Día a editar" value={day.weekday} onChange={setWeekdayChoice} options={days.map((d) => ({ value: d.weekday, label: d.label }))} />
          </div>
          <RoutineEditor
            key={day.weekday}
            day={day}
            onChange={(next) => saveRoutine.mutate(days.map((d) => (d.weekday === next.weekday ? next : d)))}
            onUseExample={() => exampleRoutine.mutate()}
            onDone={onDone}
          />
        </>
      )}
    </div>
  );
}
