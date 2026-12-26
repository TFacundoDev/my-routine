"use client";

import { useState } from "react";
import { useToday } from "@/shared/hooks/use-today";
import { plural, t } from "@/shared/i18n";
import { DashedButton, HeroInput, Sheet, SheetActions } from "@/shared/ui";
import { useSettings, useUpdateSettings } from "../../application/use-settings";
import { padTime, unpadTime, type Milestone } from "../../domain/settings";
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
  const sorted = milestones
    .map((milestone, index) => ({ milestone, index }))
    .sort((a, b) => a.milestone.date.localeCompare(b.milestone.date) || padTime(a.milestone.time ?? "99:00").localeCompare(padTime(b.milestone.time ?? "99:00")));
  const upcoming = sorted.filter((m) => m.milestone.date >= today);
  const past = sorted.filter((m) => m.milestone.date < today).reverse();

  const list = (items: typeof sorted, label: string) => (
    <ul aria-label={label} className="flex flex-col divide-y divide-line-soft rounded-3xl bg-surface px-4">
      {items.map((m) => (
        <li key={`${m.milestone.date}-${m.index}`}>
          <button type="button" aria-haspopup="dialog" onClick={() => setEditing(m)} className="flex min-h-16 w-full cursor-pointer items-center py-2.5">
            <MilestoneRow milestone={m.milestone} today={today} />
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="flex flex-col gap-3">
      {upcoming.length > 0 && list(upcoming, t("Upcoming dates"))}
      <DashedButton tone="accent" onClick={() => setEditing({ index: null, milestone: { date: today, label: "" } })}>
        {t("Add a date")}
      </DashedButton>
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
  const valid = label.trim() !== "" && date !== "";
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSave({ date, label: label.trim(), ...(time && { time: unpadTime(time) }) });
      }}
    >
      <HeroInput label={t("What is it")} placeholder={t("What is it?")} tone="accent" value={label} onChange={setLabel} />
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
