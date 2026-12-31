"use client";

import Link from "next/link";
import { useState } from "react";
import { MILESTONE_LOOK, MilestoneRow, featuredMilestones, upcomingMilestones, type Milestone, type MilestoneKind } from "@/modules/settings";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { describeDaysLeft, isSoon } from "@/shared/lib/dates";
import { Icon, TONES } from "@/shared/ui";

type Filter = MilestoneKind | "all";

/** Próximas fechas: a la vista, la importante más cercana; al tocarla se despliegan todas, por categoría. */
export function UpcomingDates({ date, milestones }: { date: string; milestones: Milestone[] }) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const upcoming = upcomingMilestones(milestones, date);
  if (upcoming.length === 0) return null;

  const kinds = (Object.keys(MILESTONE_LOOK) as MilestoneKind[]).filter((kind) => upcoming.some((m) => m.kind === kind));
  // Si la categoría elegida se quedó sin fechas, se ven todas.
  const chosen = filter !== "all" && kinds.includes(filter) ? filter : "all";
  const groups = kinds.filter((kind) => chosen === "all" || chosen === kind);

  return (
    <section aria-label={t("Upcoming dates")} className="flex flex-col">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-9 max-w-full cursor-pointer items-center gap-1.5 self-start text-left text-sm"
      >
        {open ? (
          <span className="flex items-center gap-1.5 font-semibold">
            <Icon name="calendar" size={16} className="flex-none text-accent" />
            {t("Upcoming dates")}
          </span>
        ) : (
          <span className="flex min-w-0 flex-col gap-1 py-1">
            {featuredMilestones(upcoming).map((m) => (
              <span key={m.index} className="flex min-w-0 items-center gap-1.5">
                <Icon name={MILESTONE_LOOK[m.kind].icon} size={16} className={cn("flex-none", TONES[MILESTONE_LOOK[m.kind].tone].text)} />
                <span className="min-w-0 truncate">{m.milestone.label}</span>
                <span className={cn("flex-none", isSoon(m.days) ? "font-semibold text-gym" : "text-muted")}>{describeDaysLeft(m.days)}</span>
              </span>
            ))}
          </span>
        )}
        <Icon name={open ? "chevronUp" : "chevronDown"} size={16} className={cn("flex-none text-muted", !open && "mt-1.5 self-start")} />
      </button>
      {open && (
        <div className="mt-1 flex animate-[fade-in_160ms_ease-out] flex-col gap-2 rounded-2xl bg-surface p-3 lg:bg-bg">
          {kinds.length > 1 && (
            <div role="group" aria-label={t("Category")} className="flex flex-wrap gap-1.5 lg:gap-1">
              {(["all", ...kinds] as Filter[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={option === chosen}
                  onClick={() => setFilter(option)}
                  className={cn(
                    "min-h-10 cursor-pointer rounded-full px-3.5 text-[13px] font-semibold transition-colors lg:px-2.5",
                    option === chosen ? "bg-inverse text-inverse-ink" : "bg-line-soft text-ink",
                  )}
                >
                  {option === "all" ? t("All|dates") : MILESTONE_LOOK[option].plural}
                </button>
              ))}
            </div>
          )}
          {groups.map((kind) => (
            <div key={kind} className="flex flex-col">
              {chosen === "all" && kinds.length > 1 && <h3 className="text-[13px] font-semibold text-muted">{MILESTONE_LOOK[kind].plural}</h3>}
              <ul>
                {upcoming
                  .filter((m) => m.kind === kind)
                  .map((m) => (
                    <li key={m.index} className="flex py-1.5">
                      <MilestoneRow item={m} />
                    </li>
                  ))}
              </ul>
            </div>
          ))}
          <Link href="/ajustes#calendar" className="flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-accent">
            <Icon name="edit" size={16} />
            {t("Edit dates")}
          </Link>
        </div>
      )}
    </section>
  );
}
