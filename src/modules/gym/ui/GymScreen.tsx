"use client";

import { useState } from "react";
import { useToday } from "@/shared/hooks/use-today";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { weekdayIndex } from "@/shared/lib/dates";
import { Button, Icon, PageHeader, type IconName } from "@/shared/ui";
import { defaultWeekday, resolvePlanForDate, useDaySets, useExampleRoutine, useRoutine } from "../application/use-workout";
import { nextPlanAfter, trainingDay } from "../domain/plan";
import { MoveDay } from "./MoveDay";
import { RoutineSetup } from "./RoutineSetup";
import { TrainingTips } from "./TrainingTips";
import { WorkoutPlayer } from "./WorkoutPlayer";

/** Gym: los días de tu rutina arriba y el entrenamiento elegido, un ejercicio a la vez. */
export function GymScreen() {
  const date = useToday();
  const { data: sets = [], isPending } = useDaySets(date);
  const routine = useRoutine();
  const exampleRoutine = useExampleRoutine();
  const [weekdayChoice, setWeekdayChoice] = useState<number | null>(null);
  const [editing, setEditing] = useState(false);
  const [moving, setMoving] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);

  if (!routine || isPending) return <p className="pt-10 text-sm text-muted">{t("Loading…")}</p>;

  // El día que te toca hoy; si hoy no toca entrenar, el próximo de tu rutina.
  const todayPlan = resolvePlanForDate(date, sets, routine);
  const weekday = weekdayChoice ?? (todayPlan ?? nextPlanAfter(weekdayIndex(date), routine))?.weekday ?? defaultWeekday(date);
  const plan = routine.find((p) => p.weekday === weekday) ?? routine[0] ?? trainingDay(weekday);

  if (editing) {
    return (
      <div className="flex flex-col gap-3 pb-44 lg:pb-28">
        <PageHeader
          title={t("Edit routine")}
          aside={
            <Button variant="gym" className="mb-1" onClick={() => setEditing(false)}>
              {t("Done")}
            </Button>
          }
        />
        <div className="lg:max-w-3xl">
          <RoutineSetup initialWeekday={plan.weekday} />
        </div>
      </div>
    );
  }

  // Todavía no hay rutina: se ofrece armarla o usar una de ejemplo.
  if (routine.length === 0) {
    return (
      <div className="flex flex-col gap-3 pb-28">
        <PageHeader title={t("Gym")} />
        <section className="flex min-h-64 flex-col items-center justify-center gap-5 rounded-3xl bg-gym p-6 text-center text-bg">
          <Icon name="gym" size={44} />
          <p className="font-display text-2xl font-bold">{t("Set up your week")}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button size="lg" onClick={() => setEditing(true)}>
              {t("Build my routine")}
            </Button>
            <Button size="lg" className="border-2 border-bg bg-transparent text-bg hover:bg-transparent" onClick={() => exampleRoutine.mutate()}>
              {t("Use an example")}
            </Button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 pb-32 lg:pb-12">
      <PageHeader
        title={plan.focus}
        aside={
          <div className="flex flex-none gap-2">
            <HeaderButton icon="tip" label={t("Training tips")} onClick={() => setTipsOpen(true)} />
            <HeaderButton icon="edit" label={t("Edit routine")} onClick={() => setEditing(true)} />
          </div>
        }
      />
      <div role="group" aria-label={t("Routine days")} className="flex gap-2">
        {routine.map((day) => {
          const active = day.weekday === plan.weekday;
          const isToday = day.weekday === todayPlan?.weekday;
          return (
            <button
              key={day.weekday}
              type="button"
              aria-pressed={active}
              onClick={() => setWeekdayChoice(day.weekday)}
              className={cn(
                "relative min-h-12 flex-1 cursor-pointer rounded-2xl text-sm font-bold transition-[background-color,transform] active:scale-95",
                active ? "bg-gym text-bg" : isToday ? "bg-gym-soft text-gym-ink" : "bg-surface text-muted",
              )}
            >
              {isToday ? t("Today") : day.label}
            </button>
          );
        })}
      </div>
      {plan.exercises.length === 0 ? (
        <Button size="lg" onClick={() => setEditing(true)}>
          {t("Add exercises")}
        </Button>
      ) : (
        // key: cada día arranca en su primer ejercicio pendiente.
        <WorkoutPlayer key={plan.weekday} date={date} plan={plan} />
      )}
      <Button variant="link" className="self-start text-muted" onClick={() => setMoving(true)}>
        <Icon name="swap" size={16} />
        {t("Move to another day")}
      </Button>
      <MoveDay open={moving} onClose={() => setMoving(false)} day={plan} routine={routine} onMoved={setWeekdayChoice} />
      <TrainingTips open={tipsOpen} onClose={() => setTipsOpen(false)} />
    </div>
  );
}

function HeaderButton({ icon, label, onClick }: { icon: IconName; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="flex size-11 cursor-pointer items-center justify-center rounded-xl bg-surface text-gym transition-transform active:scale-90"
    >
      <Icon name={icon} size={20} />
    </button>
  );
}
