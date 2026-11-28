"use client";

import { useState } from "react";
import { useSettings } from "@/modules/settings";
import { todayKey } from "@/shared/lib/dates";
import { Button, ChipGroup, Disclosure, ProgressBar, useToast } from "@/shared/ui";
import { useEnglishMinutes, useLogEnglish } from "../application/use-english";
import { ACTIVITIES, CATEGORIES, type ActivityCategory } from "../domain/activities";

/** Qué practicar hoy: minutos del día y actividades por tipo. */
export function ActivitiesPanel() {
  const date = todayKey();
  const toast = useToast();
  const { data: settings } = useSettings();
  const minutes = useEnglishMinutes(date) ?? 0;
  const goal = settings?.goals.englishMinutes ?? 60;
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
