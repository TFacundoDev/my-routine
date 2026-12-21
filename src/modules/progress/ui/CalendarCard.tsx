"use client";

import { useState, type ReactNode } from "react";
import { useEnglishDay, useNewWordsBetween } from "@/modules/english";
import { useStudyDay } from "@/modules/learning";
import { useWorkoutSummary } from "@/modules/gym";
import { choiceName, findMeal, hasChoice, useMealChoices } from "@/modules/nutrition";
import { useSettings } from "@/modules/settings";
import { useDayResults, useDayReview, type ReviewStatus } from "@/modules/today";
import { addDays, formatDayShort } from "@/shared/lib/dates";
import { cn } from "@/shared/lib/cn";
import { Dialog, Icon, ProgressBar, type IconName } from "@/shared/ui";
import { endOfMonth, monthGrid, monthLabel, shiftMonth, startOfMonth } from "../domain/progress";

const WEEKDAY_LETTERS = ["L", "M", "X", "J", "V", "S", "D"];

/**
 * Calendario por mes: cada día pintado según lo que hiciste (igual que Tu semana).
 * Tocar un día abre una ventana con todo lo de ese día, separado por partes.
 */
export function CalendarCard({ today }: { today: string }) {
  const [month, setMonth] = useState(startOfMonth(today));
  const [selected, setSelected] = useState<string | null>(null);
  const results = useDayResults(month, endOfMonth(month));
  const isCurrentMonth = month === startOfMonth(today);

  // Al pasar de día dentro de la ventana, el calendario sigue al mes de ese día.
  const select = (date: string) => {
    setSelected(date);
    if (startOfMonth(date) !== month) setMonth(startOfMonth(date));
  };

  return (
    <section aria-label="Calendario" className="flex flex-col gap-3 rounded-2xl bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          aria-label="Mes anterior"
          onClick={() => setMonth((m) => shiftMonth(m, -1))}
          className="flex size-11 cursor-pointer items-center justify-center rounded-xl hover:bg-surface-muted"
        >
          <Icon name="chevronLeft" />
        </button>
        <span className="text-[15px] font-semibold first-letter:uppercase">{monthLabel(month)}</span>
        <button
          type="button"
          aria-label="Mes siguiente"
          disabled={isCurrentMonth}
          onClick={() => setMonth((m) => shiftMonth(m, 1))}
          className="flex size-11 cursor-pointer items-center justify-center rounded-xl hover:bg-surface-muted disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <Icon name="chevronRight" />
        </button>
      </div>

      <div role="grid" aria-label={`Días de ${monthLabel(month)}`} className="flex flex-col gap-1.5">
        <div role="row" className="grid grid-cols-7 gap-1.5">
          {WEEKDAY_LETTERS.map((d) => (
            <span key={d} role="columnheader" className="text-center text-xs font-semibold text-muted">
              {d}
            </span>
          ))}
        </div>
        {monthGrid(month).map((week, i) => (
          <div key={i} role="row" className="grid grid-cols-7 gap-1.5">
            {week.map((date, j) => {
              if (!date) return <span key={j} role="gridcell" />;
              const future = date > today;
              const r = results?.[date];
              const pct = r && r.total > 0 ? r.done / r.total : 0;
              return (
                <button
                  key={date}
                  type="button"
                  role="gridcell"
                  disabled={future}
                  aria-label={`${formatDayShort(date)}${r && r.total > 0 ? `: ${r.done} de ${r.total}` : ""}. Ver el día`}
                  onClick={() => select(date)}
                  className={cn(
                    "relative flex h-10 cursor-pointer items-center justify-center rounded-lg text-sm font-semibold transition-colors disabled:cursor-default sm:h-11",
                    future ? "text-muted/50" : pct >= 1 ? "bg-ok text-white hover:bg-ok/90" : pct > 0 ? "bg-ok/30 hover:bg-ok/40" : "bg-bg hover:bg-surface-muted",
                    date === today && "ring-2 ring-accent",
                  )}
                >
                  {Number(date.slice(8))}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        <Legend className="bg-ok" label="Completo" />
        <Legend className="bg-ok/30" label="Parcial" />
        <Legend className="bg-bg ring-1 ring-line" label="Sin anotar" />
        <span>Tocá un día para ver el detalle.</span>
      </div>

      <Dialog
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected === today ? "Hoy" : selected ? formatDayShort(selected) : ""}
        actions={
          selected && (
            <div className="flex flex-none">
              <button
                type="button"
                aria-label="Día anterior"
                onClick={() => select(addDays(selected, -1))}
                className="flex size-11 cursor-pointer items-center justify-center rounded-xl text-muted hover:bg-surface-muted"
              >
                <Icon name="chevronLeft" />
              </button>
              <button
                type="button"
                aria-label="Día siguiente"
                disabled={selected >= today}
                onClick={() => select(addDays(selected, 1))}
                className="flex size-11 cursor-pointer items-center justify-center rounded-xl text-muted hover:bg-surface-muted disabled:cursor-default disabled:opacity-30"
              >
                <Icon name="chevronRight" />
              </button>
            </div>
          )
        }
      >
        {selected && <DayDetail key={selected} date={selected} today={today} />}
      </Dialog>
    </section>
  );
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("size-3 rounded", className)} />
      {label}
    </span>
  );
}

/** Todo lo de un día, cada parte en su recuadro. */
function DayDetail({ date, today }: { date: string; today: string }) {
  const { data: settings } = useSettings();
  const review = useDayReview(date);
  const study = useStudyDay(date);
  const english = useEnglishDay(date, settings?.goals.englishMinutes ?? 60);
  const newWords = useNewWordsBetween(date, date);
  const workout = useWorkoutSummary(date);
  const { data: meals } = useMealChoices(date);
  if (!review || !study || !meals) return <p className="text-sm text-muted">Cargando…</p>;

  const eaten = meals.filter(hasChoice);
  const exercisesDone = workout?.exercises.filter((e) => e.sets.length > 0) ?? [];
  const learned = [...study.entries.map((e) => ({ text: e.title, hint: e.context.replace("Tema · ", "") })), ...study.notes.map((n) => ({ text: n.text, hint: "Nota del día" }))];
  const counted = review.blocks.filter((b) => b.status !== "skipped");
  const doneBlocks = counted.filter((b) => b.status === "done").length;
  const notOpened = !review.logged && date !== today;

  return (
    <div className="flex flex-col gap-3">
      <Part icon="today" title="Bloques" aside={counted.length > 0 && !notOpened ? `${doneBlocks} de ${counted.length}` : undefined}>
        {notOpened ? (
          <Empty text="Ese día no abriste la app." />
        ) : review.blocks.length === 0 ? (
          <Empty text="No había nada planeado." />
        ) : (
          <>
            <ProgressBar value={doneBlocks} max={counted.length} label="Bloques hechos" className="mb-1" />
            <ul className="flex flex-col gap-1.5">
              {review.blocks.map((b) => (
                <li key={b.id} className="flex items-center gap-2.5 text-sm">
                  <StatusIcon status={b.status} />
                  <span className={cn("min-w-0 flex-1", b.status === "skipped" && "text-muted line-through", b.status === "pending" && "text-muted")}>{b.title}</span>
                  <span className="flex-none text-xs text-muted tabular-nums">{b.time}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </Part>

      <div className="grid gap-3 sm:grid-cols-2">
        <Part icon="learn" title="Aprendizaje">
          {learned.length === 0 ? (
            <Empty />
          ) : (
            <ul className="flex flex-col gap-1.5">
              {learned.map((l, i) => (
                <li key={i} className="flex flex-col text-sm">
                  <span className="font-semibold break-words">{l.text}</span>
                  <span className="text-xs text-muted">{l.hint}</span>
                </li>
              ))}
            </ul>
          )}
        </Part>

        <Part icon="talk" title="Inglés">
          {!english || (english.minutes === 0 && !newWords) ? (
            <Empty />
          ) : (
            <div className="flex gap-4">
              <Stat value={`${english.minutes}`} label="min de práctica" />
              {newWords ? <Stat value={`${newWords}`} label={newWords === 1 ? "palabra nueva" : "palabras nuevas"} /> : null}
            </div>
          )}
        </Part>

        <Part icon="gym" title="Gym">
          {exercisesDone.length === 0 ? (
            <Empty text="No entrenaste." />
          ) : (
            <div className="flex flex-col gap-1.5">
              {workout && (
                <span className="text-sm">
                  <span className="font-semibold">Rutina del {workout.name.toLowerCase()}</span>
                  <span className="text-muted"> · {workout.focus}</span>
                </span>
              )}
              <ul className="flex flex-col gap-1">
                {exercisesDone.map((e) => (
                  <li key={e.key} className="flex justify-between gap-2 text-sm">
                    <span className="min-w-0">{e.name}</span>
                    <span className="flex-none text-xs text-muted">
                      {e.sets.length} {e.sets.length === 1 ? "serie" : "series"}
                      {e.sets.some((s) => s.kg) ? ` · ${Math.max(...e.sets.map((s) => s.kg ?? 0))} kg` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Part>

        <Part icon="food" title="Comidas">
          {eaten.length === 0 ? (
            <Empty text="No anotaste comidas." />
          ) : (
            <ul className="flex flex-col gap-1">
              {eaten.map((c) => (
                <li key={c.id} className="flex flex-col text-sm">
                  <span className="text-xs text-muted">{findMeal(c.meal).name}</span>
                  <span>{choiceName(c)}</span>
                </li>
              ))}
            </ul>
          )}
        </Part>
      </div>
    </div>
  );
}

function Part({ icon, title, aside, children }: { icon: IconName; title: string; aside?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2 rounded-2xl bg-bg p-3.5">
      <h3 className="flex items-center gap-2">
        <span className="flex size-7 flex-none items-center justify-center rounded-lg bg-accent-soft text-accent-ink">
          <Icon name={icon} size={16} />
        </span>
        <span className="flex-1 text-[15px] font-semibold">{title}</span>
        {aside && <span className="text-[13px] font-semibold text-muted">{aside}</span>}
      </h3>
      {children}
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <span className="flex flex-col">
      <span className="font-display text-2xl leading-tight font-bold">{value}</span>
      <span className="text-xs text-muted">{label}</span>
    </span>
  );
}

function Empty({ text = "Nada anotado." }: { text?: string }) {
  return <p className="text-sm text-muted">{text}</p>;
}

function StatusIcon({ status }: { status: ReviewStatus }) {
  if (status === "done")
    return (
      <span aria-label="Hecho" className="flex size-5 flex-none items-center justify-center rounded-full bg-ok text-white">
        <Icon name="check" size={12} strokeWidth={3} />
      </span>
    );
  if (status === "skipped") return <span aria-label="Ese día no tocaba" className="size-5 flex-none rounded-full border-2 border-dashed border-line" />;
  return <span aria-label="Sin hacer" className="size-5 flex-none rounded-full border-2 border-line" />;
}
