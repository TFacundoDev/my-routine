"use client";

import { useState } from "react";
import { currentStage } from "@/modules/settings";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Cells, Icon, TONES } from "@/shared/ui";
import type { DayPlan } from "../application/use-day-plan";
import { blockStyle } from "./block-style";
import { StageSheet } from "./StageSheet";
import { UpcomingDates } from "./UpcomingDates";

/** Avance del día, etapa y próximas fechas. En la compu es el panel de la derecha. */
export function DayOverview({ date, plan }: { date: string; plan: DayPlan }) {
  const [stageOpen, setStageOpen] = useState(false);
  const { settings, schedule, done, total } = plan;

  return (
    <>
      <aside className="flex flex-col gap-2 lg:sticky lg:top-6 lg:order-2 lg:rounded-2xl lg:bg-surface lg:p-4">
        {/* Resumen del día, solo en la compu: cuánto llevás y qué toca ahora. */}
        <div className="hidden flex-col gap-0.5 lg:flex">
          <span className="text-[13px] font-medium text-muted">{t("Today's progress")}</span>
          <span className="font-display text-[28px] font-bold leading-tight">
            {done} <span className="text-[15px] font-medium text-muted">{t("of {total} done", { total })}</span>
          </span>
        </div>
        <Cells
          cells={plan.counted.map((block) => {
            const progress = plan.progressFor(block.kind);
            const partial = progress && progress.max > 0 ? progress.value / progress.max : 0;
            return { key: block.id, tone: blockStyle(block).tone, fill: plan.isDone(block) ? 1 : partial };
          })}
          value={done}
          max={total}
          label={t("Today's progress")}
        />
        {plan.current && !plan.isDone(plan.current) && (
          <p className="hidden text-sm lg:block">
            <span className={cn("font-bold", TONES[blockStyle(plan.current).tone].text)}>{t("Now")}</span> {plan.titleOf(plan.current)}
          </p>
        )}

        <div className="mt-2 flex flex-col gap-0.5">
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => setStageOpen(true)}
            className="-ml-1 flex min-h-9 cursor-pointer items-center gap-1 self-start rounded-lg px-1 text-left text-xs font-semibold text-muted"
          >
            {schedule.key === "weekend" ? t("Weekend · stage: {name}", { name: currentStage(settings).name }) : t("Stage: {title}", { title: schedule.title })}
            <Icon name="chevronDown" size={14} />
            <span className="sr-only">{t("Change stage")}</span>
          </button>
          <UpcomingDates date={date} milestones={settings.calendar.milestones} />
        </div>
      </aside>
      <StageSheet open={stageOpen} settings={settings} onClose={() => setStageOpen(false)} />
    </>
  );
}
