"use client";

import Link from "next/link";
import { useToday } from "@/shared/hooks/use-today";
import { useMemo, useState } from "react";
import { addDays, formatWeekRange, startOfWeek, weekdayShort } from "@/shared/lib/dates";
import { cn } from "@/shared/lib/cn";
import { Icon, PageHeader } from "@/shared/ui";
import { useBodyWeights, useSaveBodyWeight, useStrengthHistory, useWeek } from "../application/use-week";
import { describeStrength, formatNumber, weekHighlight, weightStatus, type WeekStats } from "../domain/progress";
import { BodyCard } from "./BodyCard";
import { MiniBars } from "./MiniBars";

const RESULT_LABELS = { complete: "Completo", partial: "Parcial", empty: "Sin anotar", free: "Libre" } as const;

export function ProgressScreen() {
  const today = useToday();
  const currentWeek = startOfWeek(today);
  const [weekStart, setWeekStart] = useState(currentWeek);
  const week = useWeek(weekStart);
  const trendWeeks = useMemo(() => [-3, -2, -1, 0].map((n) => addDays(weekStart, n * 7)), [weekStart]);
  const strength = useStrengthHistory(trendWeeks);
  const { data: weights } = useBodyWeights(trendWeeks);
  const saveWeight = useSaveBodyWeight();
  const isCurrent = weekStart === currentWeek;
  const weekWeight = weights?.at(-1) ?? null;

  return (
    <div className="flex flex-col gap-3 pb-28 lg:pb-12">
      <PageHeader eyebrow="Resumen semanal" title="Progreso" />

      {!week ? (
        <p className="text-sm text-muted">Cargando…</p>
      ) : (
        <>
          {/* La semana: arriba el selector, a la izquierda los días y a la derecha el resumen. */}
          <section aria-label="Tu semana" className="flex flex-col gap-3 rounded-2xl bg-inverse p-4 text-inverse-ink lg:p-5">
            <div className="flex items-center justify-between">
              <button
                type="button"
                aria-label="Semana anterior"
                onClick={() => setWeekStart((w) => addDays(w, -7))}
                className="-ml-2 flex size-10 cursor-pointer items-center justify-center rounded-xl hover:bg-white/10"
              >
                <Icon name="chevronLeft" />
              </button>
              <span className="text-[15px] font-semibold">{isCurrent ? "Esta semana" : formatWeekRange(weekStart)}</span>
              <button
                type="button"
                aria-label="Semana siguiente"
                disabled={isCurrent}
                onClick={() => setWeekStart((w) => addDays(w, 7))}
                className="-mr-2 flex size-10 cursor-pointer items-center justify-center rounded-xl hover:bg-white/10 disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent"
              >
                <Icon name="chevronRight" />
              </button>
            </div>
            <div className="flex flex-col gap-3.5 xl:flex-row xl:items-center xl:gap-10">
              <ol className="grid grid-cols-7 gap-1.5 xl:w-[460px] xl:flex-none" aria-label="Días de la semana">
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
                            !isFuture && d.result === "empty" && "border-2 border-inverse-muted",
                            !isFuture && d.result === "free" && "bg-inverse-muted",
                          )}
                        />
                      </span>
                    </li>
                  );
                })}
              </ol>
              <div className="flex flex-col gap-2">
                <p className="text-[15px] lg:text-base">{weekHighlight(week.stats)}</p>
                <div className="flex flex-wrap gap-x-3.5 gap-y-1 text-xs opacity-80">
                  <span className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-[#4ade80]" />
                    Completo
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full border-2 border-[#4ade80]" />
                    Parcial
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full border-2 border-inverse-muted" />
                    Sin anotar
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-inverse-muted" />
                    Libre
                  </span>
                </div>
              </div>
            </div>
          </section>

          <WeekNumbers stats={week.stats} />
        </>
      )}

      {/* En la compu: fuerza y peso lado a lado; lo que necesitás por día debajo, a lo ancho. */}
      <div className="flex flex-col gap-3 lg:grid lg:grid-cols-2 lg:items-stretch lg:gap-6">
        <section className="flex flex-col gap-3 rounded-2xl bg-surface p-4" aria-labelledby="strength-title">
          <div className="flex flex-col gap-0.5">
            <h2 id="strength-title" className="font-display text-lg font-bold">
              Fuerza
            </h2>
            <p className="text-[13px] text-muted">Tu máximo de cada semana en el ejercicio principal de cada día.</p>
          </div>
          {strength?.length === 0 && (
            <p className="text-sm text-muted">
              Cuando armes tu rutina, acá vas a ver cómo suben tus kilos.{" "}
              <Link href="/gym" className="font-semibold text-accent">
                Ir a Gym
              </Link>
            </p>
          )}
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
        </section>

        <section className="flex flex-col gap-3 rounded-2xl bg-surface p-4" aria-labelledby="weight-title">
          <div className="flex flex-col gap-0.5">
            <h2 id="weight-title" className="font-display text-lg font-bold">
              Peso corporal
            </h2>
            <p className="text-[13px] text-muted">Una vez por semana, mismo día y en ayunas.</p>
          </div>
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
          {weights && <WeightStatus status={weightStatus(weights)} />}
        </section>
      </div>
      <BodyCard />
    </div>
  );
}

function WeightStatus({ status }: { status: ReturnType<typeof weightStatus> }) {
  return (
    <div
      className={cn("flex flex-col gap-0.5 rounded-xl p-3", status.tone === "good" ? "bg-ok-soft text-ok-ink" : status.tone === "warn" ? "bg-warn-soft text-warn-ink" : "bg-bg")}
    >
      <p className="text-[15px] font-semibold">{status.title}</p>
      <p className={cn("text-[13px]", status.tone === "neutral" && "text-muted")}>{status.text}</p>
    </div>
  );
}

/** Los números de la semana. Solo se muestran los que tienen algo: una grilla de ceros no dice nada. */
function WeekNumbers({ stats }: { stats: WeekStats }) {
  const items: Array<[string, string]> = [];
  if (stats.gymDays > 0) items.push([`${stats.gymDays}`, stats.gymDays === 1 ? "día de gym" : "días de gym"]);
  if (stats.englishMinutes > 0) items.push([`${stats.englishMinutes}`, "min de inglés"]);
  if (stats.newWords > 0) items.push([`${stats.newWords}`, stats.newWords === 1 ? "palabra nueva" : "palabras nuevas"]);
  if (stats.learnedItems > 0) items.push([`${stats.learnedItems}`, stats.learnedItems === 1 ? "concepto aprendido" : "conceptos aprendidos"]);
  if (stats.proteinAverage !== null) items.push([`${stats.proteinAverage} g`, "proteína promedio"]);
  if (stats.runKm > 0) items.push([`${formatNumber(stats.runKm)} km`, "corridos"]);
  if (items.length === 0) return null;
  return (
    <section className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6" aria-label="Números de la semana">
      {items.map(([value, label]) => (
        <div key={label} className="flex flex-col gap-0.5 rounded-2xl bg-surface p-3.5">
          <span className="font-display text-[26px] font-bold">{value}</span>
          <span className="text-[13px] text-muted">{label}</span>
        </div>
      ))}
    </section>
  );
}
