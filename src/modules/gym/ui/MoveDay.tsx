"use client";

import { midSentence, t } from "@/shared/i18n";
import { MoveDaySheet, useToast } from "@/shared/ui";
import { useSaveRoutine } from "../application/use-workout";
import { TRAINING_WEEKDAYS, moveDay, type DayPlan } from "../domain/plan";

interface MoveDayProps {
  open: boolean;
  onClose: () => void;
  day: DayPlan;
  routine: DayPlan[];
  onMoved: (weekday: number) => void;
}

/** Pasar el entrenamiento de un día a otro, por ejemplo si ese día no podés ir. */
export function MoveDay({ open, onClose, day, routine, onMoved }: MoveDayProps) {
  const saveRoutine = useSaveRoutine();
  const toast = useToast();
  return (
    <MoveDaySheet
      open={open}
      onClose={onClose}
      title={t("Move {day} to…", { day: midSentence(day.name) })}
      days={TRAINING_WEEKDAYS.filter((d) => d.weekday !== day.weekday).map((d) => ({
        value: d.weekday,
        name: d.name,
        content: routine.find((p) => p.weekday === d.weekday)?.focus ?? null,
        empty: t("Rest"),
      }))}
      onMove={(to) => {
        saveRoutine.mutate(moveDay(routine, day.weekday, to));
        onMoved(to);
        const name = TRAINING_WEEKDAYS.find((d) => d.weekday === to)?.name ?? "";
        toast.showUndo(t("{focus} is now on {day}", { focus: day.focus, day: midSentence(name) }), () => {
          saveRoutine.mutate(routine);
          onMoved(day.weekday);
        });
      }}
    />
  );
}
