"use client";

import { useState } from "react";
import { midSentence, t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Button, Icon, useConfirm } from "@/shared/ui";
import { useExampleRoutine, useRoutine, useSaveRoutine } from "../application/use-workout";
import { TRAINING_WEEKDAYS, trainingDay } from "../domain/plan";
import { DayEditor } from "./DayEditor";
import { MoveDay } from "./MoveDay";

/**
 * Armar la rutina: los días de la semana arriba (tocar uno con + lo suma, los demás se eligen para editar)
 * y abajo los ejercicios del día elegido.
 */
export function RoutineSetup({ initialWeekday }: { initialWeekday?: number }) {
  const confirm = useConfirm();
  const routine = useRoutine();
  const saveRoutine = useSaveRoutine();
  const exampleRoutine = useExampleRoutine();
  const [weekdayChoice, setWeekdayChoice] = useState<number | null>(initialWeekday ?? null);
  const [moving, setMoving] = useState(false);
  if (!routine) return <p className="text-sm text-muted">{t("Loading…")}</p>;
  const days = routine;
  const day = days.find((d) => d.weekday === weekdayChoice) ?? days[0];

  const removeDay = async (existing: NonNullable<typeof day>) => {
    const count = existing.exercises.length;
    const message = count > 0 ? t("Its exercises will be removed from your routine. Your history won't be deleted.") : undefined;
    if (!(await confirm({ title: t("Stop training on {day}?", { day: midSentence(existing.name) }), message, confirmLabel: t("Remove day") }))) return;
    saveRoutine.mutate(days.filter((d) => d.weekday !== existing.weekday));
  };
  const loadExample = async () => {
    const message = t("It replaces your days and exercises. Your weight history won't be deleted.");
    if (days.length > 0 && !(await confirm({ title: t("Use the example routine?"), message, confirmLabel: t("Use example"), tone: "neutral" }))) return;
    exampleRoutine.mutate();
  };

  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label={t("Training days")} className="grid grid-cols-5 gap-2">
        {TRAINING_WEEKDAYS.map((d) => {
          const trains = days.some((x) => x.weekday === d.weekday);
          const active = d.weekday === day?.weekday;
          return (
            <button
              key={d.weekday}
              type="button"
              aria-pressed={trains ? active : undefined}
              aria-label={trains ? d.name : t("Train on {day}", { day: midSentence(d.name) })}
              onClick={() => {
                if (!trains) saveRoutine.mutate([...days, trainingDay(d.weekday)].sort((a, b) => a.weekday - b.weekday));
                setWeekdayChoice(d.weekday);
              }}
              className={cn(
                "flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-2xl text-sm font-bold transition-[background-color,transform] active:scale-95",
                active ? "bg-gym text-bg" : trains ? "bg-gym-soft text-gym-ink" : "bg-surface text-muted",
              )}
            >
              {d.label}
              {!trains && <Icon name="plus" size={14} strokeWidth={3} />}
            </button>
          );
        })}
      </div>

      {!day ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl bg-surface p-6 text-center">
          <p className="font-display text-xl font-bold">{t("Tap the days you go to the gym")}</p>
          <Button onClick={() => void loadExample()}>{t("Use an example")}</Button>
        </div>
      ) : (
        <>
          <DayEditor key={day.weekday} day={day} onChange={(next) => saveRoutine.mutate(days.map((d) => (d.weekday === next.weekday ? next : d)))} />
          <div className="flex flex-wrap justify-between gap-x-4">
            <Button variant="link" onClick={() => setMoving(true)}>
              <Icon name="swap" size={16} />
              {t("Move to another day")}
            </Button>
            <Button variant="link" className="text-muted" onClick={() => void removeDay(day)}>
              <Icon name="trash" size={16} />
              {t("Remove {day}", { day: midSentence(day.name) })}
            </Button>
            <Button variant="link" className="text-muted" onClick={() => void loadExample()}>
              {t("Use the example")}
            </Button>
          </div>
          <MoveDay open={moving} onClose={() => setMoving(false)} day={day} routine={days} onMoved={setWeekdayChoice} />
        </>
      )}
    </div>
  );
}
