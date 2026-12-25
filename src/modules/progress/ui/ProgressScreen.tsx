"use client";

import Link from "next/link";
import { useIsDesktop } from "@/shared/hooks/use-media-query";
import { useToday } from "@/shared/hooks/use-today";
import { useMemo, useState, type ReactNode } from "react";
import { addDays, formatWeekRange, startOfWeek, weekdayShort } from "@/shared/lib/dates";
import { cn } from "@/shared/lib/cn";
import { Icon, PageHeader } from "@/shared/ui";
import { useStrengthHistory, useWeek, type WeekData } from "../application/use-week";
import { describeStrength, formatNumber, weekHighlight, type WeekStats } from "../domain/progress";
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
        aria-label="Semana anterior"
        onClick={() => setWeekStart((w) => addDays(w, -7))}
        className="flex size-11 cursor-pointer items-center justify-center rounded-xl hover:bg-surface-muted"
      >
        <Icon name="chevronLeft" />
      </button>
      <span className="flex flex-col items-center leading-tight">
        <span className="text-[15px] font-semibold">{isCurrent ? "Esta semana" : weekStart === addDays(currentWeek, -7) ? "La semana pasada" : "Otra semana"}</span>
        <span className="text-xs text-muted">{formatWeekRange(weekStart)}</span>
      </span>
      <button
        type="button"
        aria-label="Semana siguiente"
        disabled={isCurrent}
        onClick={() => setWeekStart((w) => addDays(w, 7))}
        className="flex size-11 cursor-pointer items-center justify-center rounded-xl hover:bg-surface-muted disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent"
      >
        <Icon name="chevronRight" />
      </button>
    </div>
  );

  const weekGroup = (
    <Group title="Tu semana">
      <section aria-label="Tu semana" className="flex flex-col gap-4 rounded-2xl bg-surface p-4">
        {weekNav}
        {!week ? <p className="text-sm text-muted">Cargando…</p> : <WeekDays week={week} today={today} current={isCurrent} />}
      </section>
    </Group>
  );

  const gymGroup = (
    <Group title="Gym">
      <section aria-label="Fuerza" className="flex flex-col gap-3 rounded-2xl bg-surface p-4">
        <p className="text-[13px] text-muted">Tus kilos máximos en el ejercicio principal de cada día, en las 4 semanas hasta la elegida.</p>
        {strength?.length === 0 && (
          <p className="text-sm">
            Cuando armes tu rutina, acá vas a ver cómo suben tus kilos.{" "}
            <Link href="/gym" className="font-semibold text-accent">
              Ir a Gym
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
              <span className="flex-none font-display text-2xl font-bold">
                {last === undefined || last === null ? <span className="text-muted">–</span> : `${formatNumber(last)} kg`}
              </span>
            </div>
          );
        })}
      </section>
    </Group>
  );

  const bodyGroup = (
    <Group title="Tu cuerpo">
      <BodyCard weekStart={weekStart} isCurrent={isCurrent} />
    </Group>
  );

  const calendarGroup = (
    <Group title="Calendario">
      <CalendarCard today={today} />
    </Group>
  );

  // Compu: a la izquierda lo de la semana elegida; a la derecha el calendario (que tiene su propio mes).
  // Celular: una columna, con el calendario después de Tu semana.
  return (
    <div className="flex flex-col gap-2 pb-28 lg:pb-12">
      <PageHeader title="Progreso" back={{ href: "/hoy", label: "Hoy" }} />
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
function WeekDays({ week, today, current }: { week: WeekData; today: string; current: boolean }) {
  return (
    <>
      <ol aria-label="Días de la semana" className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {week.days.map((d) => {
          const isToday = d.date === today;
          const isFuture = d.date > today;
          const pct = d.total > 0 ? Math.round((d.done / d.total) * 100) : 0;
          const name = isToday ? "Hoy" : weekdayShort(d.date);
          const label = isFuture ? `${name}: todavía no llegó` : d.result === "free" ? `${name}: libre` : `${name}: ${d.done} de ${d.total} hechos`;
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
                {!isFuture && pct > 0 && <span className={cn("w-full rounded-lg", pct >= 100 ? "bg-ok" : "bg-ok/55")} style={{ height: `${pct}%` }} />}
              </span>
              <span aria-hidden="true" className={cn("text-xs font-semibold", d.result === "complete" ? "text-ok-ink" : "text-muted")}>
                {isFuture ? "" : d.result === "free" ? "–" : d.total > 0 ? `${d.done}/${d.total}` : "0"}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="text-[15px]">{weekHighlight(week.stats, current)}</p>
      <WeekNumbers stats={week.stats} />
    </>
  );
}

/** Los números de la semana. Solo se muestran los que tienen algo: una grilla de ceros no dice nada. */
function WeekNumbers({ stats }: { stats: WeekStats }) {
  const items: Array<[string, string]> = [];
  if (stats.gymDays > 0) items.push([`${stats.gymDays}`, stats.gymDays === 1 ? "día de gym" : "días de gym"]);
  if (stats.englishMinutes > 0) items.push([`${stats.englishMinutes}`, "min de inglés"]);
  if (stats.newWords > 0) items.push([`${stats.newWords}`, stats.newWords === 1 ? "palabra nueva" : "palabras nuevas"]);
  if (stats.learnedItems > 0) items.push([`${stats.learnedItems}`, stats.learnedItems === 1 ? "concepto aprendido" : "conceptos aprendidos"]);
  if (stats.proteinAverage !== null) items.push([`${stats.proteinAverage} g`, "proteína promedio"]);
  if (stats.runKm > 0) items.push([`${formatNumber(stats.runKm)} km`, "corridos"]);
  if (items.length === 0) return null;
  return (
    <section className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-label="Números de la semana">
      {items.map(([value, label]) => (
        <div key={label} className="flex flex-col gap-0.5 rounded-xl bg-bg p-3">
          <span className="font-display text-[22px] font-bold">{value}</span>
          <span className="text-[13px] text-muted">{label}</span>
        </div>
      ))}
    </section>
  );
}
