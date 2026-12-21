"use client";

import { useState, type ReactNode } from "react";
import { useEnglishDay, useNewWordsBetween } from "@/modules/english";
import { useStudyDay } from "@/modules/learning";
import { useWorkoutSummary } from "@/modules/gym";
import { choiceName, findMeal, hasChoice, useMealChoices } from "@/modules/nutrition";
import { useSettings } from "@/modules/settings";
import { useDayResults, useDayReview, type ReviewStatus } from "@/modules/today";
import { formatDayShort } from "@/shared/lib/dates";
import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";
import { endOfMonth, monthGrid, monthLabel, shiftMonth, startOfMonth } from "../domain/progress";

const WEEKDAY_LETTERS = ["L", "M", "X", "J", "V", "S", "D"];

/**
 * Calendario por mes: cada día pintado según lo que hiciste (igual que Tu semana).
 * Tocás un día y abajo aparece todo lo de ese día: bloques, lo aprendido, inglés, gym y comidas.
 */
export function CalendarCard({ today }: { today: string }) {
  const [month, setMonth] = useState(startOfMonth(today));
  const [selected, setSelected] = useState(today);
  const results = useDayResults(month, endOfMonth(month));
  const isCurrentMonth = month === startOfMonth(today);

  return (
    <section aria-label="Calendario" className="flex flex-col gap-4 rounded-2xl bg-surface p-4">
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

      <div role="grid" aria-label={`Días de ${monthLabel(month)}`} className="flex flex-col gap-1 lg:max-w-md">
        <div role="row" className="grid grid-cols-7 gap-1">
          {WEEKDAY_LETTERS.map((d) => (
            <span key={d} role="columnheader" className="text-center text-xs text-muted">
              {d}
            </span>
          ))}
        </div>
        {monthGrid(month).map((week, i) => (
          <div key={i} role="row" className="grid grid-cols-7 gap-1">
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
                  aria-selected={date === selected}
                  aria-label={`${formatDayShort(date)}${r && r.total > 0 ? `: ${r.done} de ${r.total}` : ""}`}
                  onClick={() => setSelected(date)}
                  className={cn(
                    "relative flex aspect-square cursor-pointer items-center justify-center rounded-lg text-sm font-semibold disabled:cursor-default",
                    future ? "text-muted/50" : pct >= 1 ? "bg-ok text-white" : pct > 0 ? "bg-ok/30" : r?.result === "free" ? "bg-line-soft text-muted" : "bg-bg",
                    date === selected && "ring-2 ring-accent ring-offset-2 ring-offset-surface",
                  )}
                >
                  {Number(date.slice(8))}
                  {date === today && <span className="absolute bottom-1 size-1 rounded-full bg-accent" />}
                </button>
              );
            })}
          </div>
        ))}
        <p className="pt-1 text-xs text-muted">Verde fuerte: completaste el día. Verde claro: hiciste una parte.</p>
      </div>

      <DayDetail key={selected} date={selected} today={today} />
    </section>
  );
}

/** Todo lo de un día. */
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
  const learned = [...study.entries.map((e) => `${e.title} · ${e.context.replace("Tema · ", "")}`), ...study.notes.map((n) => n.text)];

  return (
    <div className="flex flex-col gap-4 border-t border-line-soft pt-4">
      <h3 className="font-display text-lg font-bold">{date === today ? "Hoy" : formatDayShort(date)}</h3>

      <Part title="Bloques">
        {!review.logged && date !== today ? (
          <p className="text-sm text-muted">Ese día no abriste la app.</p>
        ) : review.blocks.length === 0 ? (
          <p className="text-sm text-muted">No había nada planeado.</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {review.blocks.map((b) => (
              <li key={b.id} className="flex items-center gap-2.5 text-sm">
                <StatusIcon status={b.status} />
                <span className={cn("min-w-0 flex-1", b.status === "skipped" && "text-muted line-through")}>{b.title}</span>
                <span className="flex-none text-xs text-muted">{b.time}</span>
              </li>
            ))}
          </ul>
        )}
      </Part>

      <Part title="Lo que aprendiste">{learned.length === 0 ? <Empty /> : <Bullets items={learned} />}</Part>

      <Part title="Inglés">
        {!english || (english.minutes === 0 && !newWords) ? (
          <Empty />
        ) : (
          <p className="text-sm">
            {english.minutes} min de práctica{newWords ? ` · ${newWords} ${newWords === 1 ? "palabra nueva" : "palabras nuevas"}` : ""}
          </p>
        )}
      </Part>

      <Part title="Gym">
        {exercisesDone.length === 0 ? (
          <Empty text="No entrenaste." />
        ) : (
          <div className="flex flex-col gap-1">
            <p className="text-sm font-semibold">{workout?.name}</p>
            <Bullets
              items={exercisesDone.map(
                (e) =>
                  `${e.name}: ${e.sets.length} ${e.sets.length === 1 ? "serie" : "series"}${e.sets.some((s) => s.kg) ? ` · hasta ${Math.max(...e.sets.map((s) => s.kg ?? 0))} kg` : ""}`,
              )}
            />
          </div>
        )}
      </Part>

      <Part title="Comidas">
        {eaten.length === 0 ? (
          <Empty text="No anotaste comidas." />
        ) : (
          <ul className="flex flex-col gap-1">
            {eaten.map((c) => (
              <li key={c.id} className="flex justify-between gap-3 text-sm">
                <span className="text-muted">{findMeal(c.meal).name}</span>
                <span className="text-right">{choiceName(c)}</span>
              </li>
            ))}
          </ul>
        )}
      </Part>
    </div>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <h4 className="text-[13px] font-bold tracking-wider text-muted uppercase">{title}</h4>
      {children}
    </div>
  );
}

function Empty({ text = "Nada anotado." }: { text?: string }) {
  return <p className="text-sm text-muted">{text}</p>;
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-1">
      {items.map((t, i) => (
        <li key={i} className="flex gap-2 text-sm">
          <span aria-hidden="true" className="text-muted">
            •
          </span>
          <span className="min-w-0 break-words">{t}</span>
        </li>
      ))}
    </ul>
  );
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
