"use client";

import Link from "next/link";
import { useState } from "react";
import { MilestoneRow, type Milestone } from "@/modules/settings";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { describeDaysLeft, isSoon } from "@/shared/lib/dates";
import { Icon } from "@/shared/ui";
import { upcomingMilestones } from "../domain/day";

/** Próximas fechas: un renglón chico con la más cercana; al tocarlo se despliegan todas. */
export function UpcomingDates({ date, milestones }: { date: string; milestones: Milestone[] }) {
  const [open, setOpen] = useState(false);
  const upcoming = upcomingMilestones(date, milestones);
  const next = upcoming[0];
  if (!next) return null;

  return (
    <section aria-label={t("Upcoming dates")} className="flex flex-col">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-9 max-w-full cursor-pointer items-center gap-1.5 self-start text-left text-sm"
      >
        <Icon name="calendar" size={16} className="flex-none text-accent" />
        {open ? (
          <span className="font-semibold">{t("Upcoming dates")}</span>
        ) : (
          <>
            <span className="min-w-0 truncate">{next.label}</span>
            <span className={cn("flex-none", isSoon(next.days) ? "font-semibold text-gym" : "text-muted")}>{describeDaysLeft(next.days)}</span>
          </>
        )}
        <Icon name={open ? "chevronUp" : "chevronDown"} size={16} className="flex-none text-muted" />
      </button>
      {open && (
        <div className="mt-1 flex animate-[fade-in_160ms_ease-out] flex-col rounded-2xl bg-surface p-2 lg:bg-bg">
          <ul>
            {upcoming.map((m) => (
              <li key={`${m.date}-${m.time}-${m.label}`} className="flex p-1.5">
                <MilestoneRow milestone={m} today={date} />
              </li>
            ))}
          </ul>
          <Link href="/ajustes#calendar" className="flex min-h-11 items-center gap-2 self-start px-2 text-sm font-semibold text-accent">
            <Icon name="edit" size={16} />
            {t("Edit dates")}
          </Link>
        </div>
      )}
    </section>
  );
}
