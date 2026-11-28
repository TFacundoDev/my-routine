"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { addDays, formatWeekRange, startOfWeek, todayKey, weekdayShort } from "@/shared/lib/dates";
import { cn } from "@/shared/lib/cn";
import { Icon, PageHeader } from "@/shared/ui";
import { useBodyWeights, useSaveBodyWeight, useStrengthHistory, useWeek } from "../application/use-week";
import { formatNumber, weekHighlight } from "../domain/progress";
import { MiniBars } from "./MiniBars";

const RESULT_LABELS = { complete: "Completo", partial: "Parcial", free: "Libre" } as const;

export function ProgressScreen() {
  const currentWeek = startOfWeek(todayKey());
  const [weekStart, setWeekStart] = useState(currentWeek);
  const week = useWeek(weekStart);
  const trendWeeks = useMemo(() => [-3, -2, -1, 0].map((n) => addDays(weekStart, n * 7)), [weekStart]);
  const strength = useStrengthHistory(trendWeeks);
  const { data: weights } = useBodyWeights(trendWeeks);
  const saveWeight = useSaveBodyWeight();
  const isCurrent = weekStart === currentWeek;
  const weekWeight = weights?.at(-1) ?? null;

  return (
    <div className="flex flex-col gap-3 pb-28">
      <PageHeader
        eyebrow="Resumen semanal"
        title="Progreso"
        aside={
          <Link href="/ajustes" aria-label="Ajustes" className="mb-1 flex size-11 items-center justify-center rounded-xl border border-line bg-surface">
            <Icon name="settings" size={22} />
          </Link>
        }
      />

      <div className="flex items-center justify-between">
        <button type="button" aria-label="Semana anterior" onClick={() => setWeekStart((w) => addDays(w, -7))} className="flex size-11 cursor-pointer items-center justify-center rounded-xl">
          <Icon name="chevronLeft" />
        </button>
        <span className="text-[15px] font-semibold">{isCurrent ? "Esta semana" : formatWeekRange(weekStart)}</span>
        <button
          type="button"
          aria-label="Semana siguiente"
          disabled={isCurrent}
          onClick={() => setWeekStart((w) => addDays(w, 7))}
          className="flex size-11 cursor-pointer items-center justify-center rounded-xl disabled:opacity-30"
        >
          <Icon name="chevronRight" />
        </button>
      </div>

      {!week ? (
        <p className="text-sm text-muted">Cargando…</p>
      ) : (
        <>
          <section className="flex flex-col gap-3.5 rounded-2xl bg-inverse p-4 text-inverse-ink">
            <ol className="grid grid-cols-7 gap-1.5" aria-label="Días de la semana">
              {week.days.map((d) => (
                <li key={d.date} className="flex flex-col items-center gap-1.5">
                  <span className="text-xs opacity-70">{weekdayShort(d.date)}</span>
                  <span
                    aria-label={`${weekdayShort(d.date)}: ${RESULT_LABELS[d.result]}`}
                    className={cn(
                      "size-7 rounded-full",
                      d.result === "complete" && "bg-[#4ade80]",
                      d.result === "partial" && "border-[3px] border-[#4ade80]",
                      d.result === "free" && "bg-inverse-muted",
                    )}
                  />
                </li>
              ))}
            </ol>
            <div className="flex gap-3.5 text-xs opacity-80">
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[#4ade80]" />Completo</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full border-2 border-[#4ade80]" />Parcial</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-inverse-muted" />Libre</span>
            </div>
            <p className="text-[15px]">{weekHighlight(week.stats)}</p>
          </section>

          <section className="grid grid-cols-2 gap-2" aria-label="Números de la semana">
            {[
              [`${week.stats.gymDays}`, "días de gym"],
              [`${week.stats.englishMinutes}`, "minutos de inglés"],
              [`${week.stats.newWords}`, "palabras nuevas"],
              [`${week.stats.learnedItems}`, "puntos aprendidos"],
              [week.stats.proteinAverage === null ? "–" : `${week.stats.proteinAverage} g`, "proteína promedio"],
              [`${formatNumber(week.stats.runKm)} km`, "corridos"],
            ].map(([value, label]) => (
              <div key={label} className="flex flex-col gap-0.5 rounded-2xl bg-surface p-3.5">
                <span className="font-display text-[26px] font-bold">{value}</span>
                <span className="text-[13px] text-muted">{label}</span>
              </div>
            ))}
          </section>
        </>
      )}

      <section className="flex flex-col gap-3 rounded-2xl bg-surface p-3.5" aria-labelledby="strength-title">
        <h2 id="strength-title" className="font-display text-lg font-bold">
          Fuerza y peso
        </h2>
        <p className="-mt-2 text-xs text-muted">Últimas 4 semanas</p>
        {strength?.map((s) => {
          const last = s.values.at(-1);
          return (
            <div key={s.key} className="grid grid-cols-[minmax(0,1fr)_96px_72px] items-center gap-2.5">
              <span className="text-sm font-medium">{s.label}</span>
              <MiniBars values={s.values} label={`Tendencia de ${s.label}`} />
              <span className="text-right text-[13px] font-semibold">{last === null || last === undefined ? "–" : `${formatNumber(last)} kg`}</span>
            </div>
          );
        })}
        {weights && (
          <div className="grid grid-cols-[minmax(0,1fr)_96px_72px] items-center gap-2.5">
            <span className="text-sm font-medium">Peso corporal</span>
            <MiniBars values={weights} label="Tendencia del peso corporal" />
            <span className="text-right text-[13px] font-semibold">{weekWeight === null ? "–" : `${formatNumber(weekWeight)} kg`}</span>
          </div>
        )}
        <div className="flex items-center justify-between gap-2.5 border-t border-line-soft pt-3">
          <label htmlFor="body-weight" className="flex flex-col gap-0.5 text-[15px] font-semibold">
            Peso de {isCurrent ? "esta semana" : "esa semana"}
            <span className="text-[13px] font-normal text-muted">Meta: +0,2 kg por semana</span>
          </label>
          <input
            key={`${weekStart}-${weekWeight}`}
            id="body-weight"
            inputMode="decimal"
            placeholder="kg"
            defaultValue={weekWeight === null ? "" : formatNumber(weekWeight)}
            onBlur={(e) => {
              const kg = Number(e.target.value.replace(",", "."));
              if (e.target.value.trim() && kg >= 30 && kg <= 250 && kg !== weekWeight) saveWeight.mutate({ weekStart, kg });
            }}
            className="h-12 w-24 rounded-xl border border-line bg-surface px-3 text-right font-display text-xl font-bold"
          />
        </div>
      </section>
    </div>
  );
}
