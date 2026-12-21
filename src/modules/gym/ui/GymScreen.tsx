"use client";

import { useState } from "react";
import { useToday } from "@/shared/hooks/use-today";
import { useSettings } from "@/modules/settings";
import { useCountdown } from "@/shared/hooks/use-countdown";
import { useIsDesktop } from "@/shared/hooks/use-media-query";
import { cn } from "@/shared/lib/cn";
import { weekdayIndex } from "@/shared/lib/dates";
import { Button, CheckButton, ChipGroup, Icon, MasterDetail, MasterItem, PageHeader } from "@/shared/ui";
import { defaultWeekday, resolvePlanForDate, useDaySets, useLastSessions, useExampleRoutine, useRoutine, useSaveSet, useSetSwap, useSwaps } from "../application/use-workout";
import { describeScheme, nextPlanAfter, trainingDay, type DayPlan } from "../domain/plan";
import { isExerciseComplete } from "../domain/workout";
import { ExerciseCard } from "./ExerciseCard";
import { RoutineSetup } from "./RoutineSetup";
import { SetRow } from "./SetRow";
import { TrainingTips } from "./TrainingTips";

export function GymScreen() {
  const date = useToday();
  const { data: sets = [], isPending } = useDaySets(date);
  const [weekdayChoice, setWeekdayChoice] = useState<number | null>(null);
  const routine = useRoutine();
  const days = routine ?? [];
  // El día que te toca hoy; si hoy no toca entrenar, el próximo de tu rutina.
  const todayPlan = resolvePlanForDate(date, sets, days);
  const nextPlan = todayPlan ? undefined : nextPlanAfter(weekdayIndex(date), days);
  const weekday = weekdayChoice ?? todayPlan?.weekday ?? nextPlan?.weekday ?? defaultWeekday(date);
  // Sin rutina todavía, un día vacío para que la pantalla tenga algo que mostrar mientras se arma.
  const plan = days.find((p) => p.weekday === weekday) ?? days[0] ?? trainingDay(weekday);

  const { data: swaps } = useSwaps();
  const { data: lastSessions = {} } = useLastSessions(date, plan, swaps ?? {});
  const { data: settings } = useSettings();
  const saveSet = useSaveSet();
  const setSwap = useSetSwap();
  const rest = useCountdown();
  const [open, setOpen] = useState<number | null>(null);
  const [editing, setEditing] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);
  const isDesktop = useIsDesktop();
  const exampleRoutine = useExampleRoutine();

  const done = plan.exercises.filter((e) => isExerciseComplete(e, sets)).length;

  if (!routine) return <p className="pt-10 text-sm text-muted">Cargando…</p>;

  // Todavía no hay rutina: se explica qué es y se ofrece armarla o usar una de ejemplo.
  if (days.length === 0 && !editing) {
    return (
      <div className="flex flex-col gap-3 pb-28">
        <PageHeader eyebrow="Gym" title="Tu rutina" />
        <section className="flex flex-col gap-3 rounded-2xl bg-surface p-4">
          <p className="text-[15px] font-semibold">Todavía no armaste tu rutina.</p>
          <p className="text-sm text-muted">
            Elegí qué días entrenás y qué ejercicios hacés cada día. Después, acá vas a anotar el peso y las repeticiones de cada serie, y la app te sugiere cuándo subir de peso.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" onClick={() => setEditing(true)}>
              Armar mi rutina
            </Button>
            <Button onClick={() => exampleRoutine.mutate()}>Usar una rutina de ejemplo</Button>
          </div>
        </section>
        <Button className="gap-1.5 self-start" aria-haspopup="dialog" onClick={() => setTipsOpen(true)}>
          <Icon name="tip" size={16} />
          Consejos para entrenar
        </Button>
        <TrainingTips open={tipsOpen} onClose={() => setTipsOpen(false)} />
      </div>
    );
  }

  if (editing) {
    return (
      <div className="flex flex-col gap-3 pb-44 lg:pb-28">
        <PageHeader eyebrow="Editando" title="Tu rutina" />
        <RoutineSetup initialWeekday={plan.weekday} onDone={() => setEditing(false)} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 pb-44 lg:pb-28">
      <PageHeader eyebrow={`${plan.name} · ${done} de ${plan.exercises.length} ejercicios`} title={plan.focus} />
      <div className="-mt-1 flex gap-2">
        <Button className="gap-1.5" aria-haspopup="dialog" onClick={() => setTipsOpen(true)}>
          <Icon name="tip" size={16} />
          Consejos
        </Button>
        <Button className="gap-1.5" onClick={() => setEditing(true)}>
          <Icon name="edit" size={16} />
          Editar rutina
        </Button>
      </div>
      <TrainingTips open={tipsOpen} onClose={() => setTipsOpen(false)} />
      {days.length > 0 && (
        <ChipGroup
          label="Día de la rutina"
          value={weekday}
          onChange={(w) => {
            setWeekdayChoice(w);
            setOpen(null);
          }}
          options={days.map((p) => ({ value: p.weekday, label: p.weekday === todayPlan?.weekday ? "Hoy" : p.label }))}
        />
      )}
      {days.length > 0 && (
        <TodayFocus
          viewing={plan}
          today={todayPlan}
          next={nextPlan}
          onBackToToday={() => {
            setWeekdayChoice(null);
            setOpen(null);
          }}
        />
      )}
      {isPending ? (
        <p className="text-sm text-muted">Cargando…</p>
      ) : (
        (() => {
          const cardProps = (exercise: (typeof plan.exercises)[number], i: number) => ({
            number: i + 1,
            exercise,
            replacement: swaps?.[exercise.key],
            sets: sets.filter((s) => s.exerciseKey === exercise.key),
            lastSession: lastSessions[exercise.key] ?? [],
            onSwap: (replacement: string | null) => setSwap.mutate({ exerciseKey: exercise.key, replacement }),
            onToggleComplete: (done: boolean) => {
              // Marca todas las series de una vez. Lo que ya cargaste (kg, reps) se mantiene.
              for (let setIndex = 1; setIndex <= exercise.sets; setIndex++) {
                saveSet.mutate({ date, exerciseKey: exercise.key, setIndex, patch: { done, performedAs: swaps?.[exercise.key] ?? null } });
              }
            },
            onSaveSet: (setIndex: number, patch: { kg?: number | null; reps?: number | null; done?: boolean }) => {
              saveSet.mutate({ date, exerciseKey: exercise.key, setIndex, patch: { ...patch, performedAs: swaps?.[exercise.key] ?? null } });
              if (patch.done) rest.start(settings?.goals.restSeconds ?? 90);
            },
            renderSet: (props: Parameters<typeof SetRow>[0]) => <SetRow key={`${exercise.key}-${props.index}-${props.log?.id ?? "new"}`} {...props} />,
          });

          if (isDesktop) {
            // Compu: la lista del día a la izquierda (con sus casillas) y el ejercicio elegido a la derecha.
            const firstPending = plan.exercises.findIndex((e) => !isExerciseComplete(e, sets));
            const index = Math.min(open ?? (firstPending === -1 ? 0 : firstPending), plan.exercises.length - 1);
            const selected = plan.exercises[index];
            return (
              <MasterDetail
                listWidth="320px"
                list={plan.exercises.map((exercise, i) => {
                  const props = cardProps(exercise, i);
                  const complete = isExerciseComplete(exercise, sets);
                  return (
                    <MasterItem
                      key={exercise.key}
                      title={
                        <span className={cn(complete && "text-muted line-through")}>
                          {i + 1}. {props.replacement ?? exercise.name}
                        </span>
                      }
                      subtitle={describeScheme(exercise)}
                      active={i === index}
                      onSelect={() => setOpen(i)}
                      leading={
                        <CheckButton
                          checked={complete}
                          label={`${complete ? "Desmarcar" : "Marcar"} ${props.replacement ?? exercise.name}`}
                          onToggle={() => props.onToggleComplete(!complete)}
                        />
                      }
                    />
                  );
                })}
              >
                {selected ? (
                  <ExerciseCard key={selected.key} {...cardProps(selected, index)} open onToggle={() => undefined} variant="panel" />
                ) : (
                  <p className="text-sm text-muted">Este día no tiene ejercicios. Agregalos con Editar rutina.</p>
                )}
              </MasterDetail>
            );
          }

          return (
            <div className="flex flex-col gap-2">
              {plan.exercises.length === 0 && <p className="text-sm text-muted">Este día no tiene ejercicios. Agregalos con Editar rutina.</p>}
              {plan.exercises.map((exercise, i) => (
                <ExerciseCard key={exercise.key} {...cardProps(exercise, i)} open={open === i} onToggle={() => setOpen((current) => (current === i ? null : i))} />
              ))}
            </div>
          );
        })()
      )}
      {rest.running && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-24 z-30 mx-auto flex max-w-lg lg:bottom-8 lg:left-[calc(15rem_+_max(0px,(100vw_-_79rem)/2)_+_2.5rem)] items-center justify-between gap-2.5 rounded-2xl bg-inverse py-2 pl-4 pr-2 text-inverse-ink shadow-lg"
        >
          <span className="flex items-baseline gap-2.5">
            <span className="text-[13px] opacity-75">Descanso</span>
            <span className="font-display text-[26px] font-bold tabular-nums">{rest.label}</span>
          </span>
          <Button variant="ghost" className="text-inverse-ink" onClick={rest.stop}>
            Saltar
          </Button>
        </div>
      )}
    </div>
  );
}

/**
 * Aviso de qué día de la rutina te toca: el de hoy resaltado; si mirás otro, cómo volver;
 * si hoy no se entrena, cuál es el próximo.
 */
function TodayFocus({ viewing, today, next, onBackToToday }: { viewing: DayPlan; today: DayPlan | null; next: DayPlan | undefined; onBackToToday: () => void }) {
  if (today && viewing.weekday === today.weekday) {
    return (
      <p className="flex items-center gap-2 rounded-xl bg-accent-soft px-3 py-2.5 text-sm text-accent-ink">
        <span className="size-2 flex-none rounded-full bg-accent" />
        <span>
          <span className="font-semibold">Hoy te toca este día</span> · {today.focus}
        </span>
      </p>
    );
  }
  if (today) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-bg px-3 py-2 text-sm">
        <span className="text-muted">
          Estás viendo {viewing.name}. Hoy te toca <span className="font-semibold text-ink">{today.name}</span>.
        </span>
        <Button variant="link" onClick={onBackToToday}>
          Volver a hoy
        </Button>
      </div>
    );
  }
  return (
    <p className="rounded-xl bg-bg px-3 py-2.5 text-sm text-muted">
      Hoy no te toca entrenar.
      {next && (
        <>
          {" "}
          El próximo es <span className="font-semibold text-ink">{next.name}</span>
          {next.weekday === viewing.weekday ? ", que es el que ves abajo." : "."}
        </>
      )}
    </p>
  );
}
