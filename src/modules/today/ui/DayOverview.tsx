"use client";

import { useState } from "react";
import { currentStage } from "@/modules/settings";
import { cn } from "@/shared/lib/cn";
import { formatDayShort } from "@/shared/lib/dates";
import { Icon, ProgressBar } from "@/shared/ui";
import type { DayPlan } from "../application/use-day-plan";
import { describeDaysLeft, describeMilestone, nextMilestone, upcomingMilestones } from "../domain/day";
import { StageSheet } from "./StageSheet";

/** Avance del día, etapa y próximas fechas. En la compu es el panel de la derecha. */
export function DayOverview({ date, plan }: { date: string; plan: DayPlan }) {
  const [stageOpen, setStageOpen] = useState(false);
  const [datesOpen, setDatesOpen] = useState(false);
  const { settings, schedule, done, total } = plan;
  const milestone = nextMilestone(date, settings.calendar.milestones);
  const upcoming = upcomingMilestones(date, settings.calendar.milestones);

  return (
    <>
      <aside className="flex flex-col gap-2 lg:sticky lg:top-6 lg:order-2 lg:rounded-2xl lg:bg-surface lg:p-4">
        {/* Resumen del día, solo en la compu: cuánto llevás y qué toca ahora. */}
        <div className="hidden flex-col gap-0.5 lg:flex">
          <span className="text-[13px] font-medium text-muted">Avance de hoy</span>
          <span className="font-display text-[28px] font-bold leading-tight">
            {done} <span className="text-[15px] font-medium text-muted">de {total} hechos</span>
          </span>
        </div>
        <ProgressBar value={done} max={total} label="Avance del día" className="h-2.5" />
        {plan.current && !plan.isDone(plan.current) && (
          <p className="hidden text-sm lg:block">
            <span className="text-[11px] font-bold tracking-wider text-accent">AHORA </span>
            {plan.current.title}
          </p>
        )}

        <div className="mt-2 flex flex-col gap-0.5">
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => setStageOpen(true)}
            className="-ml-1 flex min-h-9 cursor-pointer items-center gap-1 self-start rounded-lg px-1 text-left text-xs font-semibold text-muted"
          >
            {schedule.key === "weekend" ? `Fin de semana · etapa: ${currentStage(settings).name}` : `Etapa: ${schedule.title}`}
            <Icon name="chevronDown" size={14} />
            <span className="sr-only">Cambiar de etapa</span>
          </button>
          {milestone && (
            <button
              type="button"
              aria-expanded={datesOpen}
              aria-controls="upcoming-dates"
              onClick={() => setDatesOpen((o) => !o)}
              className="-ml-1 flex min-h-9 cursor-pointer items-center gap-1 self-start rounded-lg px-1 text-left text-sm lg:hidden"
            >
              {describeMilestone(milestone)}
              <Icon name={datesOpen ? "chevronUp" : "chevronDown"} size={16} className="text-muted lg:hidden" />
              <span className="sr-only">{datesOpen ? "Ocultar próximas fechas" : "Ver próximas fechas"}</span>
            </button>
          )}
          {/* En la compu las próximas fechas se ven siempre; en el celular se despliegan. */}
          {upcoming.length > 0 && <span className="mt-2 hidden text-xs font-semibold text-muted lg:block">Próximas fechas</span>}
          {upcoming.length > 0 && (
            <ul id="upcoming-dates" aria-label="Próximas fechas" className={cn("mt-1 flex-col gap-1.5 rounded-2xl bg-surface p-3 lg:flex lg:bg-bg", datesOpen ? "flex" : "hidden")}>
              {upcoming.map((m) => (
                <li key={`${m.date}-${m.time}-${m.label}`} className="flex flex-col gap-0.5 text-sm">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="text-muted">
                      {formatDayShort(m.date)}
                      {m.time && ` · ${m.time} h`}
                    </span>
                    <span className="flex-none text-[13px] font-semibold text-muted">{describeDaysLeft(m.days)}</span>
                  </span>
                  <span className="min-w-0">{m.label}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
      <StageSheet open={stageOpen} settings={settings} onClose={() => setStageOpen(false)} />
    </>
  );
}
