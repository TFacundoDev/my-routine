"use client";

import Link from "next/link";
import { useState } from "react";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { IconTile } from "@/shared/ui";
import type { useStrengthHistory } from "../application/use-week";
import { describeStrength, formatNumber } from "../domain/progress";
import { Trend } from "./Trend";

/** Cuántos ejercicios se ven sin desplegar. */
const PREVIEW = 4;

/** Los kilos de cada ejercicio en las últimas semanas. Primero los que más subieron. */
export function StrengthCard({ series }: { series: ReturnType<typeof useStrengthHistory> }) {
  const [all, setAll] = useState(false);
  if (!series) return null;
  const shown = all ? series : series.slice(0, PREVIEW);
  return (
    <section aria-label={t("Strength")} className="flex flex-col gap-2 rounded-3xl bg-surface p-5">
      <h2 className="flex items-center gap-3 font-display text-xl font-bold">
        <IconTile icon="gym" tone="gym" />
        {t("Strength")}
      </h2>
      {series.length === 0 && (
        <Link href="/gym" className="flex min-h-11 items-center text-[15px] font-semibold text-gym">
          {t("Log a workout to see your weights")}
        </Link>
      )}
      <ul className="flex flex-col divide-y divide-line-soft">
        {shown.map((s) => {
          const last = s.values.filter((v) => v !== null).at(-1);
          const trend = describeStrength(s.values);
          return (
            <li key={s.key} className="flex items-center gap-3 py-3">
              <Trend values={s.values} tone="gym" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-[15px] leading-snug font-semibold">{s.label}</span>
                <span className={cn("text-[13px]", trend.tone === "up" ? "font-semibold text-ok-ink" : "text-muted")}>{trend.text}</span>
              </span>
              {last != null && <span className="flex-none font-display text-xl font-bold whitespace-nowrap">{formatNumber(last)} kg</span>}
            </li>
          );
        })}
      </ul>
      {series.length > PREVIEW && (
        <button type="button" aria-expanded={all} onClick={() => setAll((a) => !a)} className="min-h-11 cursor-pointer self-start text-sm font-semibold text-gym">
          {all ? t("Show less") : t("Show all {length}", { length: series.length })}
        </button>
      )}
    </section>
  );
}
