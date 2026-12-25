"use client";

import Link from "next/link";
import { useState } from "react";
import { useToday } from "@/shared/hooks/use-today";
import { useSettings } from "@/modules/settings";
import { cn } from "@/shared/lib/cn";
import { Button, CheckButton, ChipGroup, Disclosure, useToast } from "@/shared/ui";
import { useActivities, useActivityMutations, useEnglishDay, useToggleEnglish } from "../application/use-english";
import { CATEGORIES, DEFAULT_ACTIVITIES, type ActivityCategory } from "../domain/activities";

/** Actividades para practicar, filtradas por tipo. El tipo ya hecho hoy lleva una marca. */
export function ActivitiesPanel() {
  const date = useToday();
  const toast = useToast();
  const { data: settings } = useSettings();
  const goal = settings?.goals.englishMinutes ?? 60;
  const day = useEnglishDay(date, goal);
  const doneCategories = day?.doneCategories ?? new Set<ActivityCategory>();
  const toggleEnglish = useToggleEnglish();
  const activities = useActivities() ?? [];
  const { addSuggested } = useActivityMutations();
  const [picked, setCategory] = useState<ActivityCategory | null>(null);
  // Arranca en lo primero que falta hoy y ahí se queda: marcar algo no cambia de tipo.
  const [first, setFirst] = useState<ActivityCategory | null>(null);
  if (first === null && day) setFirst(day.missing[0] ?? "speaking");
  const category = picked ?? first ?? "speaking";
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-2">
      <ChipGroup
        label="Tipo de práctica"
        compact
        value={category}
        onChange={(c) => {
          setCategory(c);
          setOpen(null);
        }}
        options={CATEGORIES.map((c) => ({ value: c.value, label: doneCategories.has(c.value) ? `${c.label} ✓` : c.label }))}
      />
      {activities.filter((a) => a.category === category).length === 0 && (
        <p className="px-0.5 py-3 text-sm text-muted">
          {activities.length === 0 ? "Todavía no tenés actividades para practicar." : "No tenés actividades de este tipo."}{" "}
          <Link href="/ajustes#english" className="font-semibold text-accent">
            Agregalas en Ajustes
          </Link>
          {DEFAULT_ACTIVITIES.some((a) => a.category === category) && (
            <Button variant="link" className="mt-1 block" onClick={() => addSuggested.mutate(category)}>
              Agregar las sugeridas de este tipo
            </Button>
          )}
        </p>
      )}
      {activities
        .filter((a) => a.category === category)
        .map((activity) => {
          const done = day?.doneKeys.has(activity.key) ?? false;
          return (
            <Disclosure
              key={activity.key}
              open={open === activity.key}
              onToggle={() => setOpen((k) => (k === activity.key ? null : activity.key))}
              leading={
                <CheckButton
                  checked={done}
                  label={`${done ? "Desmarcar" : "Marcar"} ${activity.title}`}
                  onToggle={() =>
                    toggleEnglish.mutate(
                      {
                        date,
                        activityKey: activity.key,
                        minutes: activity.minutes,
                        done: !done,
                      },
                      {
                        onSuccess: () =>
                          toast.show({
                            message: done ? `Quitado: ${activity.title}` : `+${activity.minutes} min de inglés`,
                          }),
                      },
                    )
                  }
                />
              }
              header={
                <span className="flex items-center justify-between gap-2.5">
                  <span className={cn("text-[15px] font-semibold", done && "text-muted line-through")}>{activity.title}</span>
                  <span className="whitespace-nowrap text-[13px] font-medium text-muted">{activity.minutes} min</span>
                </span>
              }
            >
              <div className="flex flex-col gap-2">
                {activity.how && <p className="text-sm">{activity.how}</p>}
                {activity.why && <p className="rounded-xl bg-accent-soft px-2.5 py-2 text-[13px] text-accent-ink">Para qué: {activity.why}</p>}
                {!activity.how && !activity.why && <p className="text-sm text-muted">Sin descripción.</p>}
              </div>
            </Disclosure>
          );
        })}
    </div>
  );
}
