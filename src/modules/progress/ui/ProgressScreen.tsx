"use client";

import { useMemo, useState } from "react";
import { useIsDesktop } from "@/shared/hooks/use-media-query";
import { useToday } from "@/shared/hooks/use-today";
import { t } from "@/shared/i18n";
import { addDays, startOfWeek } from "@/shared/lib/dates";
import { PageHeader } from "@/shared/ui";
import { useStrengthHistory, useWeek } from "../application/use-week";
import { startOfMonth } from "../domain/progress";
import { BodyCard } from "./BodyCard";
import { CalendarCard } from "./CalendarCard";
import { DayDialog } from "./DayDialog";
import { StrengthCard } from "./StrengthCard";
import { WeekHero } from "./WeekHero";
import { WeekNumbers } from "./WeekNumbers";

/** Progreso: tu semana, el mes, tus pesos en el gym y tu cuerpo. */
export function ProgressScreen() {
  const today = useToday();
  const isDesktop = useIsDesktop();
  const [weekStart, setWeekStart] = useState(startOfWeek(today));
  const [month, setMonth] = useState(startOfMonth(today));
  const [day, setDay] = useState<string | null>(null);
  const week = useWeek(weekStart);
  const trendWeeks = useMemo(() => [-3, -2, -1, 0].map((n) => addDays(weekStart, n * 7)), [weekStart]);
  const strength = useStrengthHistory(trendWeeks);

  // Al pasar de día dentro de la ventana, el calendario sigue al mes de ese día.
  const selectDay = (date: string) => {
    setDay(date);
    setMonth(startOfMonth(date));
  };

  const hero = <WeekHero weekStart={weekStart} today={today} week={week} onWeek={setWeekStart} onDay={selectDay} />;
  const numbers = week && <WeekNumbers stats={week.stats} />;
  const calendar = <CalendarCard today={today} month={month} onMonth={setMonth} onSelect={selectDay} />;
  const gym = <StrengthCard series={strength} />;
  const body = <BodyCard weekStart={weekStart} isCurrent={weekStart === startOfWeek(today)} />;

  return (
    <div className="flex flex-col gap-3 pb-28 lg:pb-12">
      <PageHeader title={t("Progress")} back={{ href: "/hoy", label: t("Today") }} />
      {isDesktop ? (
        <div className="grid grid-cols-2 items-start gap-4">
          <div className="flex flex-col gap-4">
            {hero}
            {numbers}
            {gym}
          </div>
          <div className="flex flex-col gap-4">
            {calendar}
            {body}
          </div>
        </div>
      ) : (
        <>
          {hero}
          {numbers}
          {calendar}
          {gym}
          {body}
        </>
      )}
      <DayDialog date={day} today={today} onSelect={selectDay} onClose={() => setDay(null)} />
    </div>
  );
}
