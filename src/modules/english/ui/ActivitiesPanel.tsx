"use client";

import { useState } from "react";
import { useSettings } from "@/modules/settings";
import { todayKey } from "@/shared/lib/dates";
import { cn } from "@/shared/lib/cn";
import { Button, ChipGroup, Disclosure, Icon, ProgressBar, useToast } from "@/shared/ui";
import { useEnglishDay, useLogEnglish } from "../application/use-english";
import { ACTIVITIES, CATEGORIES, type ActivityCategory } from "../domain/activities";

/** Qué practicar hoy: minutos del día y actividades por tipo. */
export function ActivitiesPanel() {
  const date = todayKey();
  const toast = useToast();
  const { data: settings } = useSettings();
  const goal = settings?.goals.englishMinutes ?? 60;
  const day = useEnglishDay(date, goal);
  const minutes = day?.minutes ?? 0;
  const missing = new Set(day?.missing ?? CATEGORIES.map((c) => c.value));
  const logEnglish = useLogEnglish();
  const [category, setCategory] = useState<ActivityCategory>("speaking");
  const [open, setOpen] = useState<string | null>(null);

  return (
    <>
      <div className="flex flex-col gap-2 rounded-2xl bg-surface p-3.5">
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-semibold">Hoy</span>
          <span className="text-sm">
            <strong className="font-display text-lg">{Math.min(minutes, goal)}</strong>
            <span className="text-muted"> de {goal} min</span>
          </span>
        </div>
        <ProgressBar value={minutes} max={goal} tone="accent" label="Minutos de inglés de hoy" className="h-2" />
        <p className="text-[13px] text-muted">Hacé al menos una actividad de cada tipo hasta sumar {goal} min. Cuáles, elegís vos.</p>
        <ul className="flex gap-3 text-[13px]" aria-label="Tipos de práctica de hoy">
          {CATEGORIES.map((c) => {
            const done = !missing.has(c.value);
            return (
              <li key={c.value} className={cn("flex items-center gap-1", done ? "font-semibold text-ok-ink" : "text-muted")}>
                <span
                  aria-hidden="true"
                  className={cn("flex size-4 items-center justify-center rounded-full", done ? "bg-ok text-white" : "border-2 border-line")}
                >
                  {done && <Icon name="check" size={10} strokeWidth={4} />}
                </span>
                {c.label}
                <span className="sr-only">{done ? ": hecho" : ": falta"}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <ChipGroup
        label="Tipo de práctica"
        className="mt-2"
        value={category}
        onChange={(c) => {
          setCategory(c);
          setOpen(null);
        }}
        options={CATEGORIES}
      />
      {ACTIVITIES.filter((a) => a.category === category).map((activity) => (
        <Disclosure
          key={activity.key}
          open={open === activity.key}
          onToggle={() => setOpen((k) => (k === activity.key ? null : activity.key))}
          header={
            <span className="flex items-center justify-between gap-2.5">
              <span className="text-[15px] font-semibold">{activity.title}</span>
              <span className="whitespace-nowrap text-[13px] font-medium text-muted">{activity.minutes} min</span>
            </span>
          }
        >
          <div className="flex flex-col gap-2">
            <p className="text-sm">{activity.how}</p>
            <p className="rounded-xl bg-accent-soft px-2.5 py-2 text-[13px] text-accent-ink">Para qué: {activity.why}</p>
            <Button
              variant="success"
              className="self-start"
              onClick={() =>
                logEnglish.mutate(
                  { date, activityKey: activity.key, minutes: activity.minutes },
                  { onSuccess: () => toast.show({ message: `+${activity.minutes} min de inglés` }) },
                )
              }
            >
              Lo hice
            </Button>
          </div>
        </Disclosure>
      ))}
    </>
  );
}
