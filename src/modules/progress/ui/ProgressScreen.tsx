"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { addDays, formatWeekRange, startOfWeek, todayKey, weekdayShort } from "@/shared/lib/dates";
import { cn } from "@/shared/lib/cn";
import { Icon, PageHeader } from "@/shared/ui";
import { useBodyWeights, useSaveBodyWeight, useStrengthHistory, useWeek } from "../application/use-week";
import { describeStrength, formatNumber, weekHighlight, weightStatus } from "../domain/progress";
import { BodyCard } from "./BodyCard";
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
  const today = todayKey();
  const weekWeight = weights?.at(-1) ?? null;

  return (
    <div className="flex flex-col gap-3 pb-28 lg:pb-12">
      <PageHeader
        eyebrow="Resumen semanal"
        title="Progreso"
        aside={
          <Link href="/ajustes" aria-label="Ajustes" className="mb-1 flex size-11 items-center justify-center rounded-xl border border-line bg-surface lg:hidden">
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

      {/* En la compu: la semana y los números a la izquierda; fuerza y peso a la derecha. */}
      <div className="flex flex-col gap-3 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
      <div className="flex flex-col gap-3">
      {!week ? (
        <p className="text-sm text-muted">Cargando…</p>
      ) : (
        <>
          <section className="flex flex-col gap-3.5 rounded-2xl bg-inverse p-4 text-inverse-ink">
            <ol className="grid grid-cols-7 gap-1.5" aria-label="Días de la semana">
              {week.days.map((d) => {
                const isToday = d.date === today;
                const isFuture = d.date > today;
                return (
                  <li key={d.date} className="flex flex-col items-center gap-1.5" aria-current={isToday ? "date" : undefined}>
                    <span className={cn("text-xs", isToday ? "font-bold opacity-100" : "opacity-70")}>{isToday ? "Hoy" : weekdayShort(d.date)}</span>
                    {/* El día de hoy lleva un aro blanco; los días que todavía no llegaron, solo el contorno. */}
                    <span className={cn("flex size-9 items-center justify-center rounded-full", isToday && "ring-2 ring-inverse-ink")}>
                      <span
                        aria-label={`${isToday ? "Hoy" : weekdayShort(d.date)}: ${isFuture ? "todavía no llegó" : RESULT_LABELS[d.result]}`}
                        className={cn(
                          "size-7 rounded-full",
                          isFuture && "border-2 border-dashed border-inverse-muted",
                          !isFuture && d.result === "complete" && "bg-[#4ade80]",
                          !isFuture && d.result === "partial" && "border-[3px] border-[#4ade80]",
                          !isFuture && d.result === "free" && "bg-inverse-muted",
                        )}
                      />
                    </span>
                  </li>
                );
              })}
            </ol>
            <div className="flex gap-3.5 text-xs opacity-80">
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[#4ade80]" />Completo</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full border-2 border-[#4ade80]" />Parcial</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-inverse-muted" />Libre</span>
            </div>
            <p className="text-[15px]">{weekHighlight(week.stats)}</p>
          </section>

          <section className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2" aria-label="Números de la semana">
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

      </div>

      <div className="flex flex-col gap-3">
      <section className="flex flex-col gap-3 rounded-2xl bg-surface p-3.5" aria-labelledby="strength-title">
        <div className="flex flex-col gap-0.5">
          <h2 id="strength-title" className="font-display text-lg font-bold">
            Fuerza
          </h2>
          <p className="text-[13px] text-muted">El máximo que levantaste en tus ejercicios clave, semana a semana. Si sube, estás progresando.</p>
        </div>
        {strength?.map((s) => {
          const last = s.values.filter((v) => v !== null).at(-1);
          const trend = describeStrength(s.values);
          return (
            <div key={s.key} className="grid grid-cols-[minmax(0,1fr)_72px_64px] items-center gap-2.5">
              <span className="flex min-w-0 flex-col">
                <span className="text-sm font-semibold">{s.label}</span>
                <span className={cn("text-xs", trend.tone === "up" ? "font-semibold text-ok-ink" : "text-muted")}>{trend.text}</span>
              </span>
              <MiniBars values={s.values} label={`${s.label}: ${trend.text}`} />
              <span className="text-right text-[15px] font-bold">{last === undefined || last === null ? "–" : `${formatNumber(last)} kg`}</span>
            </div>
          );
        })}
        <p className="border-t border-line-soft pt-2.5 text-xs text-muted">Sale de los kilos que anotás en Gym. Cada barra es una semana; la última es la actual.</p>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl bg-surface p-3.5" aria-labelledby="weight-title">
        <div className="flex flex-col gap-0.5">
          <h2 id="weight-title" className="font-display text-lg font-bold">
            Peso corporal
          </h2>
          <p className="text-[13px] text-muted">Para ganar músculo sin sumar grasa, la idea es subir unos 0,2 kg por semana. Pesate una vez por semana, mismo día y en ayunas.</p>
        </div>
        {weights && (
          <WeightStatus status={weightStatus(weights)} />
        )}
        <div className="flex items-center justify-between gap-2.5">
          <label htmlFor="body-weight" className="text-[15px] font-semibold">
            Tu peso {isCurrent ? "esta semana" : "esa semana"}
          </label>
          <span className="flex items-center gap-2">
            {weights && <MiniBars values={weights} label="Tu peso en las últimas 4 semanas" className="w-16" />}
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
          </span>
        </div>
      </section>
      <BodyCard />
      </div>
      </div>
    </div>
  );
}

function WeightStatus({ status }: { status: ReturnType<typeof weightStatus> }) {
  return (
    <div className={cn("flex flex-col gap-0.5 rounded-xl p-3", status.tone === "good" ? "bg-ok-soft text-ok-ink" : status.tone === "warn" ? "bg-warn-soft text-warn-ink" : "bg-bg")}>
      <p className="text-[15px] font-semibold">{status.title}</p>
      <p className={cn("text-[13px]", status.tone === "neutral" && "text-muted")}>{status.text}</p>
    </div>
  );
}
