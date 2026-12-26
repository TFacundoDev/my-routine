"use client";

import { useDayResults } from "@/modules/today";
import { midSentence, t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { formatDayShort, WEEKDAYS_SHORT } from "@/shared/lib/dates";
import { Icon } from "@/shared/ui";
import { endOfMonth, monthGrid, monthLabel, shiftMonth, startOfMonth } from "../domain/progress";

/** Cuatro verdes, de poco a todo: el día se pinta según cuánto hiciste. */
const LEVELS = ["bg-bg text-ink", "bg-ok/25 text-ink", "bg-ok/55 text-ink", "bg-ok text-white"] as const;
const levelOf = (done: number, total: number) => (total === 0 || done === 0 ? 0 : done >= total ? 3 : done / total >= 0.5 ? 2 : 1);

interface CalendarCardProps {
  today: string;
  /** Primer día del mes que se ve. */
  month: string;
  onMonth: (month: string) => void;
  onSelect: (date: string) => void;
}

/** Calendario por mes: cada día más verde cuanto más hiciste. Tocar uno muestra todo lo de ese día. */
export function CalendarCard({ today, month, onMonth, onSelect }: CalendarCardProps) {
  const results = useDayResults(month, endOfMonth(month));
  const isCurrentMonth = month === startOfMonth(today);
  const arrow = "flex size-11 cursor-pointer items-center justify-center rounded-full bg-bg transition-transform active:scale-90 disabled:cursor-default disabled:opacity-30";

  return (
    <section aria-label={t("Calendar")} className="flex flex-col gap-4 rounded-3xl bg-surface p-5">
      <div className="flex items-center gap-2">
        <h2 className="min-w-0 flex-1 font-display text-xl font-bold">{monthLabel(month)}</h2>
        <button type="button" aria-label={t("Previous month")} onClick={() => onMonth(shiftMonth(month, -1))} className={arrow}>
          <Icon name="chevronLeft" />
        </button>
        <button type="button" aria-label={t("Next month")} disabled={isCurrentMonth} onClick={() => onMonth(shiftMonth(month, 1))} className={arrow}>
          <Icon name="chevronRight" />
        </button>
      </div>

      <div role="grid" aria-label={t("Days in {month}", { month: midSentence(monthLabel(month)) })} className="flex flex-col gap-1.5">
        <div role="row" className="grid grid-cols-7 gap-1.5">
          {WEEKDAYS_SHORT.map((d) => (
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
              const { done, total } = results?.[date] ?? { done: 0, total: 0 };
              return (
                <button
                  key={date}
                  type="button"
                  role="gridcell"
                  disabled={future}
                  aria-label={`${formatDayShort(date)}${total > 0 ? `: ${t("{done} of {total}", { done, total })}` : ""}. ${t("See the day")}`}
                  onClick={() => onSelect(date)}
                  className={cn(
                    "flex aspect-square max-h-12 w-full cursor-pointer items-center justify-center rounded-xl text-sm font-semibold transition-transform active:scale-90 disabled:cursor-default disabled:active:scale-100",
                    future ? "text-muted/50" : LEVELS[levelOf(done, total)],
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
    </section>
  );
}
