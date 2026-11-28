"use client";

import { useState } from "react";
import { useSettings } from "@/modules/settings";
import { todayKey } from "@/shared/lib/dates";
import { cn } from "@/shared/lib/cn";
import {
  CheckButton,
  ChipGroup,
  Disclosure,
  Icon,
  ProgressBar,
  useToast,
} from "@/shared/ui";
import { useEnglishDay, useToggleEnglish } from "../application/use-english";
import {
  ACTIVITIES,
  CATEGORIES,
  type ActivityCategory,
} from "../domain/activities";

/** Qué practicar hoy: minutos del día y actividades por tipo. */
export function ActivitiesPanel() {
  const date = todayKey();
  const toast = useToast();
  const { data: settings } = useSettings();
  const goal = settings?.goals.englishMinutes ?? 60;
  const day = useEnglishDay(date, goal);
  const minutes = day?.minutes ?? 0;
  const missing = new Set(day?.missing ?? CATEGORIES.map((c) => c.value));
  const toggleEnglish = useToggleEnglish();
  const [category, setCategory] = useState<ActivityCategory>("speaking");
  const [open, setOpen] = useState<string | null>(null);

  return (
    // En la compu: el resumen de hoy fijo a la izquierda y las actividades a la derecha.
    <div className="flex flex-col gap-2 lg:grid lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start lg:gap-6">
      <div className="flex flex-col gap-2 rounded-2xl bg-surface p-3.5 lg:sticky lg:top-6">
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-semibold">Hoy</span>
          <span className="text-sm">
            <strong className="font-display text-lg">
              {Math.min(minutes, goal)}
            </strong>
            <span className="text-muted"> de {goal} min</span>
          </span>
        </div>
        <ProgressBar
          value={minutes}
          max={goal}
          tone="accent"
          label="Minutos de inglés de hoy"
          className="h-2"
        />
        <p className="text-[13px] text-muted">
          Hacé al menos una actividad de cada tipo hasta sumar {goal} min.
          Cuáles, elegís vos.
        </p>
        <ul
          className="flex gap-3 text-[13px] lg:hidden"
          aria-label="Tipos de práctica de hoy"
        >
          {CATEGORIES.map((c) => {
            const done = !missing.has(c.value);
            return (
              <li
                key={c.value}
                className={cn(
                  "flex items-center gap-1",
                  done ? "font-semibold text-ok-ink" : "text-muted",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-4 items-center justify-center rounded-full",
                    done ? "bg-ok text-white" : "border-2 border-line",
                  )}
                >
                  {done && <Icon name="check" size={10} strokeWidth={4} />}
                </span>
                {c.label}
                <span className="sr-only">{done ? ": hecho" : ": falta"}</span>
              </li>
            );
          })}
        </ul>
        {/* En la compu, los tipos van en esta tarjeta como lista: muestran si ya hiciste uno y filtran las actividades. */}
        <div role="radiogroup" aria-label="Tipo de práctica" className="mt-1 hidden flex-col gap-1 lg:flex">
          {CATEGORIES.map((c) => {
            const done = !missing.has(c.value);
            const active = c.value === category;
            return (
              <button
                key={c.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setCategory(c.value);
                  setOpen(null);
                }}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl px-3 text-left text-[15px] transition-colors",
                  active ? "bg-inverse font-semibold text-inverse-ink" : "hover:bg-bg",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn("flex size-5 items-center justify-center rounded-full", done ? "bg-ok text-white" : cn("border-2", active ? "border-inverse-muted" : "border-line"))}
                >
                  {done && <Icon name="check" size={12} strokeWidth={4} />}
                </span>
                <span className="flex-1">{c.label}</span>
                <span className={cn("text-xs", active ? "opacity-70" : "text-muted")}>{done ? "hecho" : "falta"}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
      <ChipGroup
        label="Tipo de práctica"
        className="mt-2 lg:hidden"
        value={category}
        onChange={(c) => {
          setCategory(c);
          setOpen(null);
        }}
        options={CATEGORIES}
      />
      {ACTIVITIES.filter((a) => a.category === category).map((activity) => {
        const done = day?.doneKeys.has(activity.key) ?? false;
        return (
          <Disclosure
            key={activity.key}
            open={open === activity.key}
            onToggle={() =>
              setOpen((k) => (k === activity.key ? null : activity.key))
            }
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
                          message: done
                            ? `Quitado: ${activity.title}`
                            : `+${activity.minutes} min de inglés`,
                        }),
                    },
                  )
                }
              />
            }
            header={
              <span className="flex items-center justify-between gap-2.5">
                <span
                  className={cn(
                    "text-[15px] font-semibold",
                    done && "text-muted line-through",
                  )}
                >
                  {activity.title}
                </span>
                <span className="whitespace-nowrap text-[13px] font-medium text-muted">
                  {activity.minutes} min
                </span>
              </span>
            }
          >
            <div className="flex flex-col gap-2">
              <p className="text-sm">{activity.how}</p>
              <p className="rounded-xl bg-accent-soft px-2.5 py-2 text-[13px] text-accent-ink">
                Para qué: {activity.why}
              </p>
            </div>
          </Disclosure>
        );
      })}
      </div>
    </div>
  );
}
