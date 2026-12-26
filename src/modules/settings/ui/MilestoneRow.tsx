import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { dayParts, daysBetween, describeDaysLeft, isSoon } from "@/shared/lib/dates";
import { DateTile } from "@/shared/ui";

/** Una fecha importante: la hojita con el día, qué es y cuánto falta. La usan Hoy y Ajustes. */
export function MilestoneRow({ milestone: m, today }: { milestone: { date: string; time?: string | null | undefined; label: string }; today: string }) {
  const days = daysBetween(today, m.date);
  const past = days < 0;
  const soon = !past && isSoon(days);
  return (
    <span className={cn("flex min-w-0 flex-1 items-center gap-3 text-left", past && "opacity-60")}>
      <DateTile date={m.date} soon={soon} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="line-clamp-2 text-[15px] leading-snug font-semibold break-words">{m.label}</span>
        <span className="text-[13px] text-muted">
          {dayParts(m.date).weekday}
          {m.time && ` ${t("at {time}", { time: m.time })}`}
        </span>
      </span>
      {!past && <span className={cn("flex-none text-sm font-semibold", soon ? "text-gym" : "text-muted")}>{describeDaysLeft(days)}</span>}
    </span>
  );
}
