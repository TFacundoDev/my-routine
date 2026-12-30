"use client";

import { useState } from "react";
import { useToday } from "@/shared/hooks/use-today";
import { plural, t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { AddButton, HeroInput, Icon, Sheet, SheetActions, TONES } from "@/shared/ui";
import { useSettings, useUpdateSettings } from "../../application/use-settings";
import { MILESTONE_KINDS, guessMilestoneKind, pastMilestones, upcomingMilestones, type UpcomingMilestone } from "../../domain/milestones";
import { padTime, unpadTime, type Milestone } from "../../domain/settings";
import { MILESTONE_LOOK } from "../milestone-look";
import { MilestoneRow } from "../MilestoneRow";

/** Una fecha abierta para editar; `index` null = nueva. */
interface Editing {
  index: number | null;
  milestone: Milestone;
}

/** Entregas, finales y otras fechas que aparecen en Hoy, ordenadas. Tocar una la edita; las que ya pasaron, aparte. */
export function CalendarSection() {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  const today = useToday();
  const [editing, setEditing] = useState<Editing | null>(null);
  const [showPast, setShowPast] = useState(false);
  if (!settings) return null;

  const { milestones } = settings.calendar;
  const write = (next: Milestone[]) => {
    update.mutate((s) => ({ ...s, calendar: { ...s.calendar, milestones: next } }));
    setEditing(null);
  };
  const upcoming = upcomingMilestones(milestones, today);
  const past = pastMilestones(milestones, today);

  const list = (items: UpcomingMilestone[], label: string) => (
    <ul aria-label={label} className="flex flex-col divide-y divide-line-soft rounded-3xl bg-surface px-4">
      {items.map((m) => (
        <li key={m.index}>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => setEditing({ index: m.index, milestone: m.milestone })}
            className="flex min-h-16 w-full cursor-pointer items-center py-2.5"
          >
            <MilestoneRow item={m} />
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="flex flex-col gap-3">
      {upcoming.length > 0 && list(upcoming, t("Upcoming dates"))}
      <AddButton tone="accent" onClick={() => setEditing({ index: null, milestone: { date: today, label: "" } })}>
        {t("Add a date")}
      </AddButton>
      {past.length > 0 && (
        <button type="button" aria-expanded={showPast} onClick={() => setShowPast((s) => !s)} className="min-h-11 cursor-pointer self-start px-2 text-sm font-semibold text-muted">
          {showPast ? t("Hide past dates") : plural(past.length, "{count} past date", "{count} past dates")}
        </button>
      )}
      {showPast && past.length > 0 && list(past, t("Past dates"))}

      <Sheet open={editing !== null} onClose={() => setEditing(null)} title={editing?.index === null ? t("New date") : t("Edit date")} focusField={editing?.index === null}>
        {editing && (
          <MilestoneForm
            key={editing.index ?? "new"}
            initial={editing.milestone}
            isNew={editing.index === null}
            onSave={(next) => write(editing.index === null ? [...milestones, next] : milestones.map((m, i) => (i === editing.index ? next : m)))}
            onDelete={() => write(milestones.filter((_, i) => i !== editing.index))}
          />
        )}
      </Sheet>
    </div>
  );
}

const inputClass = "h-14 w-full min-w-0 rounded-2xl bg-bg px-4 text-base font-semibold text-ink";

function MilestoneForm({ initial, isNew, onSave, onDelete }: { initial: Milestone; isNew: boolean; onSave: (milestone: Milestone) => void; onDelete: () => void }) {
  const [label, setLabel] = useState(initial.label);
  const [date, setDate] = useState(initial.date);
  const [time, setTime] = useState(initial.time ? padTime(initial.time) : "");
  // Mientras no elijas una, se sugiere por el nombre.
  const [picked, setPicked] = useState(initial.kind ?? null);
  const kind = picked ?? guessMilestoneKind(label);
  const valid = label.trim() !== "" && date !== "";
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSave({ date, label: label.trim(), kind, ...(time && { time: unpadTime(time) }) });
      }}
    >
      <HeroInput label={t("What is it")} placeholder={t("What is it?")} tone="accent" value={label} onChange={setLabel} />
      <div role="group" aria-label={t("Category")} className="grid grid-cols-4 gap-2">
        {MILESTONE_KINDS.map((option) => {
          const { label: name, icon, tone } = MILESTONE_LOOK[option];
          return (
            <button
              key={option}
              type="button"
              aria-pressed={option === kind}
              onClick={() => setPicked(option)}
              className={cn(
                "flex min-h-17 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl px-1 text-[13px] font-semibold transition-[background-color,transform] active:scale-95",
                option === kind ? TONES[tone].solid : "bg-bg text-muted",
              )}
            >
              <Icon name={icon} size={20} />
              {name}
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-2">
        <label className="flex min-w-0 flex-col gap-1.5 text-[15px] font-semibold">
          {t("Day")}
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
        </label>
        <label className="flex min-w-0 flex-col gap-1.5 text-[15px] font-semibold">
          <span>
            {t("Time")} <span className="font-normal text-muted">{t("(optional)")}</span>
          </span>
          <input type="time" aria-label={t("Time")} value={time} onChange={(e) => setTime(e.target.value)} className={inputClass} />
        </label>
      </div>
      <SheetActions saveLabel={isNew ? t("Add") : t("Save")} disabled={!valid} onDelete={isNew ? undefined : onDelete} deleteLabel={t("Delete date")} />
    </form>
  );
}
