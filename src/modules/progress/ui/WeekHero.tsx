"use client";

import { plural, t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { addDays, formatWeekRange, startOfWeek, weekdayShort } from "@/shared/lib/dates";
import { Icon } from "@/shared/ui";
import type { WeekData } from "../application/use-week";

interface WeekHeroProps {
  weekStart: string;
  today: string;
  /** undefined mientras carga. */
  week: WeekData | undefined;
  onWeek: (weekStart: string) => void;
  onDay: (date: string) => void;
}

/** La semana elegida: cuántos bloques hiciste y cada día como una columna que se llena. Tocar un día muestra su detalle. */
export function WeekHero({ weekStart, today, week, onWeek, onDay }: WeekHeroProps) {
  const currentWeek = startOfWeek(today);
  const isCurrent = weekStart === currentWeek;
  const name = isCurrent ? t("This week") : weekStart === addDays(currentWeek, -7) ? t("Last week") : formatWeekRange(weekStart);
  const done = week?.days.reduce((sum, d) => sum + d.done, 0) ?? 0;
  const full = week?.stats.completeDays ?? 0;
  const arrow =
    "flex size-11 flex-none cursor-pointer items-center justify-center rounded-full bg-bg/20 transition-transform active:scale-90 disabled:cursor-default disabled:opacity-40";

  return (
    <section aria-label={t("Your week")} className="flex flex-col gap-5 rounded-3xl bg-ok p-5 text-bg">
      <div className="flex items-center gap-2">
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="font-display text-xl leading-tight font-bold">{name}</h2>
          {name !== formatWeekRange(weekStart) && <span className="text-sm font-medium">{formatWeekRange(weekStart)}</span>}
        </div>
        <button type="button" aria-label={t("Previous week")} onClick={() => onWeek(addDays(weekStart, -7))} className={arrow}>
          <Icon name="chevronLeft" />
        </button>
        <button type="button" aria-label={t("Next week")} disabled={isCurrent} onClick={() => onWeek(addDays(weekStart, 7))} className={arrow}>
          <Icon name="chevronRight" />
        </button>
      </div>

      <div className="flex items-end justify-between gap-3">
        <p className="flex items-baseline gap-2">
          <span className="font-display text-5xl leading-none font-bold tabular-nums">{done}</span>{" "}
          <span className="text-base font-semibold">{done === 1 ? t("block done") : t("blocks done")}</span>
        </p>
        {full > 0 && (
          <span className="flex flex-none items-center gap-1 rounded-full bg-bg px-3 py-1.5 text-sm font-bold text-ok">
            <Icon name="check" size={14} strokeWidth={3} />
            {plural(full, "{count} full day", "{count} full days")}
          </span>
        )}
      </div>

      {/* key: al cambiar de semana, las columnas vuelven a crecer. */}
      <ol key={weekStart} aria-label={t("Days of the week")} className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {(week?.days ?? []).map((d, i) => {
          const isToday = d.date === today;
          const isFuture = d.date > today;
          const pct = d.total > 0 ? Math.round((d.done / d.total) * 100) : 0;
          const day = isToday ? t("Today") : weekdayShort(d.date);
          return (
            <li key={d.date} aria-current={isToday ? "date" : undefined}>
              <button
                type="button"
                disabled={isFuture}
                aria-label={`${day}: ${isFuture ? t("not here yet") : d.result === "free" ? t("free") : t("{done} of {total} done", { done: d.done, total: d.total })}`}
                onClick={() => onDay(d.date)}
                className="flex w-full cursor-pointer flex-col items-center gap-1.5 disabled:cursor-default"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex h-20 w-full max-w-12 items-end overflow-hidden rounded-xl",
                    isFuture ? "border-2 border-dashed border-bg/40" : "bg-bg/20",
                    isToday && "ring-2 ring-bg ring-offset-2 ring-offset-ok",
                  )}
                >
                  {!isFuture && pct > 0 && (
                    <span
                      className="w-full origin-bottom animate-[grow-y_500ms_cubic-bezier(0.3,1,0.4,1)_backwards] rounded-xl bg-bg"
                      style={{ height: `${pct}%`, animationDelay: `${i * 50}ms` }}
                    />
                  )}
                </span>
                <span aria-hidden="true" className={cn("text-xs", isToday ? "font-bold" : "font-medium")}>
                  {day}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
