"use client";

import Link from "next/link";
import { useIsDesktop } from "@/shared/hooks/use-media-query";
import { useToday } from "@/shared/hooks/use-today";
import { useMemo, useState, type ReactNode } from "react";
import { addDays, formatWeekRange, startOfWeek, weekdayShort } from "@/shared/lib/dates";
import { cn } from "@/shared/lib/cn";
import { Icon, PageHeader, TONES, type IconName, type Tone } from "@/shared/ui";
import { useStrengthHistory, useWeek, type WeekData } from "../application/use-week";
import { describeStrength, formatNumber, type WeekStats } from "../domain/progress";
import { BodyCard } from "./BodyCard";
import { CalendarCard } from "./CalendarCard";

export function ProgressScreen() {
  const today = useToday();
  const currentWeek = startOfWeek(today);
  const [weekStart, setWeekStart] = useState(currentWeek);
  const week = useWeek(weekStart);
  const trendWeeks = useMemo(() => [-3, -2, -1, 0].map((n) => addDays(weekStart, n * 7)), [weekStart]);
  const strength = useStrengthHistory(trendWeeks);
  const isCurrent = weekStart === currentWeek;
  const isDesktop = useIsDesktop();

  const weekNav = (
    <div className="flex items-center justify-between gap-2">
      <button
        type="button"
        aria-label="Previous week"
        onClick={() => setWeekStart((w) => addDays(w, -7))}
        className="flex size-11 cursor-pointer items-center justify-center rounded-xl hover:bg-surface-muted"
      >
        <Icon name="chevronLeft" />
      </button>
      <span className="flex flex-col items-center leading-tight">
        <span className="text-[15px] font-semibold">{isCurrent ? "This week" : weekStart === addDays(currentWeek, -7) ? "Last week" : "Another week"}</span>
        <span className="text-xs text-muted">{formatWeekRange(weekStart)}</span>
      </span>
      <button
        type="button"
        aria-label="Next week"
        disabled={isCurrent}
        onClick={() => setWeekStart((w) => addDays(w, 7))}
        className="flex size-11 cursor-pointer items-center justify-center rounded-xl hover:bg-surface-muted disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent"
      >
        <Icon name="chevronRight" />
      </button>
    </div>
  );

  const weekGroup = (
    <Group title="Your week">
      <section aria-label="Your week" className="flex flex-col gap-4 rounded-2xl bg-surface p-4">
        {weekNav}
        {!week ? <p className="text-sm text-muted">Loading…</p> : <WeekDays week={week} today={today} />}
      </section>
    </Group>
  );

  const gymGroup = (
    <Group title="Gym">
      <section aria-label="Strength" className="flex flex-col gap-3 rounded-2xl bg-surface p-4">
        {strength?.length === 0 && (
          <p className="text-sm">
            Build your routine and you&apos;ll see your weights go up here.{" "}
            <Link href="/gym" className="font-semibold text-accent">
              Go to Gym
            </Link>
          </p>
        )}
        {strength?.map((s) => {
          const last = s.values.filter((v) => v !== null).at(-1);
          const trend = describeStrength(s.values);
          return (
            <div key={s.key} className="flex items-center justify-between gap-3 border-t border-line-soft pt-3 first-of-type:border-t-0 first-of-type:pt-0">
              <span className="flex min-w-0 flex-col">
                <span className="text-[15px] font-semibold">{s.label}</span>
                <span className={cn("text-[13px]", trend.tone === "up" ? "font-semibold text-ok-ink" : "text-muted")}>{trend.text}</span>
              </span>
              <Trend values={s.values} />
              <span className="w-24 flex-none text-right whitespace-nowrap font-display text-2xl font-bold">
                {last === undefined || last === null ? <span className="text-muted">–</span> : `${formatNumber(last)} kg`}
              </span>
            </div>
          );
        })}
      </section>
    </Group>
  );

  const bodyGroup = (
    <Group title="Your body">
      <BodyCard weekStart={weekStart} isCurrent={isCurrent} />
    </Group>
  );

  const calendarGroup = (
    <Group title="Calendar">
      <CalendarCard today={today} />
    </Group>
  );

  // Compu: a la izquierda lo de la semana elegida; a la derecha el calendario (que tiene su propio mes).
  // Celular: una columna, con el calendario después de Tu semana.
  return (
    <div className="flex flex-col gap-2 pb-28 lg:pb-12">
      <PageHeader title="Progress" back={{ href: "/hoy", label: "Today" }} />
      {isDesktop ? (
        <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-start gap-6">
          <div className="flex flex-col gap-2">
            {weekGroup}
            {gymGroup}
            {bodyGroup}
          </div>
          <div className="sticky top-6 flex flex-col gap-2">{calendarGroup}</div>
        </div>
      ) : (
        <>
          {weekGroup}
          {calendarGroup}
          {gymGroup}
          {bodyGroup}
        </>
      )}
    </div>
  );
}

/** Título chico que agrupa las tarjetas de un mismo tema. */
function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-3 flex flex-col gap-2">
      <h2 className="px-1 text-[13px] font-bold tracking-wider text-muted uppercase">{title}</h2>
      {children}
    </div>
  );
}

/**
 * Cada día como una columnita que se llena según lo que hiciste, con el número abajo.
 * Se entiende sin leyenda: más lleno, más hiciste. Los días libres llevan un guion y los que vienen quedan vacíos.
 */
function WeekDays({ week, today }: { week: WeekData; today: string }) {
  return (
    <>
      <ol aria-label="Days of the week" className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {week.days.map((d, i) => {
          const isToday = d.date === today;
          const isFuture = d.date > today;
          const pct = d.total > 0 ? Math.round((d.done / d.total) * 100) : 0;
          const name = isToday ? "Today" : weekdayShort(d.date);
          const label = isFuture ? `${name}: not here yet` : d.result === "free" ? `${name}: free` : `${name}: ${d.done} of ${d.total} done`;
          return (
            <li key={d.date} aria-label={label} aria-current={isToday ? "date" : undefined} className="flex flex-col items-center gap-1.5">
              <span className={cn("text-xs", isToday ? "font-bold text-accent" : "text-muted")}>{name}</span>
              <span
                aria-hidden="true"
                className={cn(
                  "relative flex h-16 w-full max-w-11 items-end overflow-hidden rounded-lg sm:h-20",
                  isFuture ? "border-2 border-dashed border-line" : "bg-line-soft",
                  isToday && "ring-2 ring-accent ring-offset-2 ring-offset-surface",
                )}
              >
                {!isFuture && pct > 0 && (
                  <span
                    className={cn("w-full origin-bottom animate-[grow-y_500ms_cubic-bezier(0.3,1,0.4,1)_backwards] rounded-lg", pct >= 100 ? "bg-ok" : "bg-ok/55")}
                    style={{ height: `${pct}%`, animationDelay: `${i * 50}ms` }}
                  />
                )}
              </span>
              <span aria-hidden="true" className={cn("text-xs font-semibold", d.result === "complete" ? "text-ok-ink" : "text-muted")}>
                {isFuture ? "" : d.result === "free" ? "–" : d.total > 0 ? `${d.done}/${d.total}` : "0"}
              </span>
            </li>
          );
        })}
      </ol>
      <WeekNumbers stats={week.stats} />
    </>
  );
}

/** Los números de la semana, cada uno del color de su sección. Solo los que tienen algo: una grilla de ceros no dice nada. */
function WeekNumbers({ stats }: { stats: WeekStats }) {
  const all: Array<{ tone: Tone; icon: IconName; value: string; label: string; show: boolean }> = [
    { tone: "gym", icon: "gym", value: `${stats.gymDays}`, label: stats.gymDays === 1 ? "gym day" : "gym days", show: stats.gymDays > 0 },
    { tone: "accent", icon: "talk", value: `${stats.englishMinutes}`, label: "min of English", show: stats.englishMinutes > 0 },
    { tone: "accent", icon: "cards", value: `${stats.newWords}`, label: stats.newWords === 1 ? "new word" : "new words", show: stats.newWords > 0 },
    { tone: "learn", icon: "learn", value: `${stats.learnedItems}`, label: stats.learnedItems === 1 ? "concept learned" : "concepts learned", show: stats.learnedItems > 0 },
    { tone: "food", icon: "food", value: `${stats.proteinAverage ?? 0} g`, label: "average protein", show: stats.proteinAverage !== null },
    { tone: "gym", icon: "run", value: `${formatNumber(stats.runKm)} km`, label: "run", show: stats.runKm > 0 },
  ];
  const items = all.filter((item) => item.show);
  if (items.length === 0) return null;
  return (
    <section className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-label="This week in numbers">
      {items.map(({ tone, icon, value, label }) => (
        <div key={label} className={cn("flex flex-col gap-1 rounded-2xl p-3.5", TONES[tone].soft)}>
          <Icon name={icon} size={20} />
          <span className="font-display text-2xl font-bold">{value}</span>
          <span className="text-[13px]">{label}</span>
        </div>
      ))}
    </section>
  );
}

/** Los kilos de cada semana como barritas: de un vistazo se ve si suben. */
function Trend({ values }: { values: Array<number | null> }) {
  const max = Math.max(...values.map((v) => v ?? 0));
  if (max === 0) return null;
  return (
    <span aria-hidden="true" className="ml-auto flex h-9 flex-none items-end gap-1">
      {values.map((v, i) => (
        <span
          key={i}
          className={cn("w-2.5 origin-bottom animate-[grow-y_500ms_cubic-bezier(0.3,1,0.4,1)_backwards] rounded-full", v === null ? "bg-line-soft" : "bg-gym")}
          // Desde un piso, para que un cambio de pocos kilos se note.
          style={{ height: v === null ? "15%" : `${Math.max(20, 100 - ((max - v) / max) * 300)}%`, animationDelay: `${i * 60}ms` }}
        />
      ))}
    </span>
  );
}
