"use client";

import Link from "next/link";
import { useState } from "react";
import type { Milestone } from "@/modules/settings";
import { useIsDesktop } from "@/shared/hooks/use-media-query";
import { cn } from "@/shared/lib/cn";
import { dayParts } from "@/shared/lib/dates";
import { Icon } from "@/shared/ui";
import { describeDaysLeft, upcomingMilestones, type UpcomingMilestone } from "../domain/day";

/** A partir de cuántos días una fecha se marca como cercana. */
const SOON_DAYS = 7;

/** Próximas fechas: en el celular se ve la primera y al tocarla se despliegan las demás; en la compu, todas. */
export function UpcomingDates({ date, milestones }: { date: string; milestones: Milestone[] }) {
  const isDesktop = useIsDesktop();
  const [open, setOpen] = useState(false);
  const [first, ...rest] = upcomingMilestones(date, milestones);
  if (!first) return null;
  const expanded = isDesktop || open;

  return (
    <section aria-label="Upcoming dates" className="flex flex-col rounded-2xl bg-surface p-2 lg:-mx-2 lg:p-0">
      {isDesktop ? (
        <MilestoneRow milestone={first} />
      ) : (
        <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex w-full cursor-pointer items-center gap-1 text-left">
          <MilestoneRow milestone={first} />
          <Icon name={open ? "chevronUp" : "chevronDown"} size={18} className="mr-1 flex-none text-muted" />
        </button>
      )}
      {expanded && (
        <div className="flex animate-[fade-in_160ms_ease-out] flex-col">
          {rest.map((m) => (
            // El mismo margen que ocupa la flecha de la primera, para que los días queden en columna.
            <div key={`${m.date}-${m.time}-${m.label}`} className="pr-6 lg:pr-0">
              <MilestoneRow milestone={m} />
            </div>
          ))}
          <Link href="/ajustes#calendar" className="flex min-h-11 items-center gap-2 self-start px-2 text-sm font-semibold text-accent">
            <Icon name="edit" size={16} />
            Edit dates
          </Link>
        </div>
      )}
    </section>
  );
}

/** Una fecha: el día como hoja de calendario, qué es y cuánto falta. */
function MilestoneRow({ milestone }: { milestone: UpcomingMilestone }) {
  const { weekday, month, day } = dayParts(milestone.date);
  const soon = milestone.days <= SOON_DAYS;
  return (
    <span className="flex min-w-0 flex-1 items-center gap-3 p-1.5">
      <span className={cn("flex size-12 flex-none flex-col items-center justify-center rounded-xl", soon ? "bg-gym-soft text-gym-ink" : "bg-accent-soft text-accent-ink")}>
        <span className="text-[11px] leading-none font-semibold">{month}</span>
        <span className="font-display text-xl leading-tight font-bold">{day}</span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="line-clamp-2 text-[15px] leading-snug font-semibold break-words">{milestone.label}</span>
        <span className="text-[13px] text-muted">
          {weekday}
          {milestone.time && ` at ${milestone.time}`}
        </span>
      </span>
      <span className={cn("flex-none text-sm font-semibold", soon ? "text-gym" : "text-muted")}>{describeDaysLeft(milestone.days)}</span>
    </span>
  );
}
