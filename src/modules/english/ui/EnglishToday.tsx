"use client";

import { useSettings } from "@/modules/settings";
import { useToday } from "@/shared/hooks/use-today";
import { ProgressBar } from "@/shared/ui";
import { useEnglishDay } from "../application/use-english";
import { CATEGORIES } from "../domain/activities";

/** Cuánto inglés llevás hoy y qué tipo de práctica falta. */
export function EnglishToday() {
  const { data: settings } = useSettings();
  const goal = settings?.goals.englishMinutes ?? 60;
  const day = useEnglishDay(useToday(), goal);
  const minutes = day?.minutes ?? 0;
  const missing = CATEGORIES.filter((c) => (day?.missing ?? CATEGORIES.map((x) => x.value)).includes(c.value));
  const left = Math.max(goal - minutes, 0);
  const note =
    missing.length > 0
      ? `Falta: ${missing.map((c) => c.label.toLowerCase()).join(", ")}.`
      : left === 0
        ? "Listo por hoy."
        : minutes === 0
          ? `Meta de hoy: ${goal} min.`
          : `Faltan ${left} min.`;

  return (
    <section aria-label="Inglés de hoy" className="flex flex-col gap-2 rounded-2xl bg-surface p-4 lg:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-semibold">Hoy</span>
        <span className="text-sm text-muted">
          <strong className="font-display text-2xl text-ink">{Math.min(minutes, goal)}</strong> de {goal} min
        </span>
      </div>
      <ProgressBar value={minutes} max={goal} tone="accent" label="Minutos de inglés de hoy" className="h-2" />
      <span className="text-[13px] text-muted">{note}</span>
    </section>
  );
}
