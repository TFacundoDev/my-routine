"use client";

import { useState } from "react";
import { useToday } from "@/shared/hooks/use-today";
import { useSettings } from "@/modules/settings";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Button, CheckButton, Icon } from "@/shared/ui";
import { useActivities, useActivityMutations, useEnglishDay, useToggleEnglish } from "../application/use-english";
import { CATEGORIES, DEFAULT_ACTIVITIES, type Activity, type ActivityCategory } from "../domain/activities";
import { CATEGORY_ICONS } from "./category-icons";
import { PracticeSites } from "./PracticeSites";

/**
 * Los tipos de práctica como botones: el que ya hiciste hoy queda en verde. Tocar uno muestra sus actividades y, en Idiomas, juegos y páginas.
 * Dentro del bloque de Hoy (`inset`) arranca abierto en lo primero que falta; en Idiomas, cerrado.
 */
export function ActivitiesPanel({ inset = false }: { inset?: boolean }) {
  const date = useToday();
  const { data: settings } = useSettings();
  const day = useEnglishDay(date, settings?.goals.englishMinutes ?? 60);
  const toggleEnglish = useToggleEnglish();
  const { addSuggested } = useActivityMutations();
  const activities = useActivities() ?? [];
  // undefined = todavía no se eligió nada.
  const [picked, setPicked] = useState<ActivityCategory | null | undefined>(undefined);
  // Lo que faltaba al abrir: marcar algo no cambia de tipo.
  const [first, setFirst] = useState<ActivityCategory | null>(null);
  if (inset && first === null && day) setFirst(day.missing[0] ?? "speaking");
  const open = picked === undefined ? first : picked;
  const shown = activities.filter((a) => a.category === open);

  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label={t("Practice types")} className="grid grid-cols-4 gap-2">
        {CATEGORIES.map(({ value, label }) => {
          const done = day?.doneCategories.has(value) ?? false;
          const active = open === value;
          return (
            <button
              key={value}
              type="button"
              aria-expanded={active}
              aria-label={done ? t("{name}, done today", { name: label }) : label}
              onClick={() => setPicked(active ? null : value)}
              className={cn(
                "relative flex min-h-22 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 transition-colors",
                done ? "bg-ok-soft text-ok-ink" : inset ? "bg-bg text-ink" : "bg-surface text-ink",
                active ? "border-ink" : "border-transparent",
              )}
            >
              <Icon name={CATEGORY_ICONS[value]} size={26} />
              <span className="text-[13px] font-semibold">{label}</span>
              {done && (
                <span className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-ok text-white">
                  <Icon name="check" size={12} strokeWidth={3.5} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {open && (
        <div key={open} className={cn("flex animate-[fade-in_160ms_ease-out] flex-col gap-1 rounded-2xl p-1.5", inset ? "bg-bg" : "bg-surface")}>
          {shown.map((activity) => (
            <ActivityRow
              key={activity.key}
              activity={activity}
              done={day?.doneKeys.has(activity.key) ?? false}
              onToggle={(done) => toggleEnglish.mutate({ date, activityKey: activity.key, minutes: activity.minutes, done })}
            />
          ))}
          {shown.length === 0 && DEFAULT_ACTIVITIES.some((a) => a.category === open) && (
            <Button className="m-1.5" onClick={() => addSuggested.mutate(open)}>
              {t("Add suggested activities")}
            </Button>
          )}
          {!inset && <PracticeSites category={open} />}
        </div>
      )}
    </div>
  );
}

/** Una actividad: la casilla la marca; tocar el nombre muestra cómo se hace. */
function ActivityRow({ activity, done, onToggle }: { activity: Activity; done: boolean; onToggle: (done: boolean) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-3 p-1.5">
        <CheckButton checked={done} label={done ? t("Unmark {name}", { name: activity.title }) : t("Mark {name}", { name: activity.title })} onToggle={() => onToggle(!done)} />
        <button
          type="button"
          aria-expanded={open}
          disabled={!activity.how}
          onClick={() => setOpen((o) => !o)}
          className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3 text-left disabled:cursor-default"
        >
          <span className={cn("min-w-0 flex-1 text-[15px] font-semibold", done && "text-muted")}>{activity.title}</span>
          <span className="flex-none text-[13px] text-muted tabular-nums">{activity.minutes} min</span>
        </button>
      </div>
      {open && <p className="animate-[fade-in_160ms_ease-out] pr-3 pb-3 pl-15.5 text-sm text-muted">{activity.how}</p>}
    </div>
  );
}
