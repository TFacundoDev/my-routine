import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { dayParts, describeDaysLeft, isSoon } from "@/shared/lib/dates";
import { DateTile, Icon } from "@/shared/ui";
import type { UpcomingMilestone } from "../domain/milestones";
import { MILESTONE_LOOK } from "./milestone-look";

/** Una fecha importante: la hojita con el día, del color de su categoría, qué es y cuánto falta. La usan Hoy y Ajustes. */
export function MilestoneRow({ item: { milestone, kind, date, days } }: { item: UpcomingMilestone }) {
  const past = days < 0;
  const look = MILESTONE_LOOK[kind];
  return (
    <span className={cn("flex min-w-0 flex-1 items-center gap-3 text-left", past && "opacity-60")}>
      <DateTile date={date} tone={look.tone} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="line-clamp-2 text-[15px] leading-snug font-semibold break-words">{milestone.label}</span>
        <span className="flex items-center gap-1.5 text-[13px] text-muted">
          <Icon name={look.icon} size={14} className="flex-none" />
          <span className="sr-only">{look.label}</span>
          {dayParts(date).weekday}
          {milestone.time && ` ${t("at {time}", { time: milestone.time })}`}
        </span>
      </span>
      {!past && <span className={cn("flex-none text-sm font-semibold", isSoon(days) ? "text-gym" : "text-muted")}>{describeDaysLeft(days)}</span>}
    </span>
  );
}
