import { cn } from "../lib/cn";
import { dayParts, type DateKey } from "../lib/dates";

/** Una fecha como hojita de calendario: el mes arriba y el día grande. En naranja si está cerca. */
export function DateTile({ date, soon = false }: { date: DateKey; soon?: boolean }) {
  const { month, day } = dayParts(date);
  return (
    <span className={cn("flex size-11 flex-none flex-col items-center justify-center rounded-xl", soon ? "bg-gym-soft text-gym-ink" : "bg-accent-soft text-accent-ink")}>
      <span className="text-[11px] leading-none font-semibold">{month}</span>
      <span className="font-display text-lg leading-tight font-bold">{day}</span>
    </span>
  );
}
