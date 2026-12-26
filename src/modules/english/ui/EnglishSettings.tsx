"use client";

import { useState } from "react";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Button, ChipGroup, DashedButton, HeroInput, Icon, Sheet, SheetActions, Stepper, useToast } from "@/shared/ui";
import { useActivities, useActivityMutations } from "../application/use-english";
import { CATEGORIES, type Activity, type ActivityCategory } from "../domain/activities";
import { CATEGORY_ICONS } from "./category-icons";

/** Lo que se edita de una actividad. */
type Draft = Pick<Activity, "title" | "minutes" | "category" | "how">;

/** Ajustes → Idiomas: las actividades de práctica, por tipo. Tocar una la edita. Las palabras se editan en Idiomas. */
export function EnglishSettings() {
  const toast = useToast();
  const activities = useActivities();
  const { add, addSuggested, save, remove, restore } = useActivityMutations();
  const [category, setCategory] = useState<ActivityCategory>("listening");
  // "new" = agregando una.
  const [editing, setEditing] = useState<Activity | "new" | null>(null);
  if (!activities) return null;
  const list = activities.filter((a) => a.category === category);
  const existing = editing === "new" ? null : editing;

  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label={t("Practice type")} className="grid grid-cols-4 gap-2">
        {CATEGORIES.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={category === value}
            onClick={() => setCategory(value)}
            className={cn(
              "flex min-h-20 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl transition-[background-color,transform] active:scale-95",
              category === value ? "bg-accent text-bg" : "bg-surface text-ink",
            )}
          >
            <Icon name={CATEGORY_ICONS[value]} size={24} />
            <span className="text-[13px] font-semibold">{label}</span>
          </button>
        ))}
      </div>

      {list.length > 0 && (
        <ul className="flex flex-col divide-y divide-line-soft rounded-3xl bg-surface px-4">
          {list.map((a) => (
            <li key={a.id}>
              <button type="button" aria-haspopup="dialog" onClick={() => setEditing(a)} className="flex min-h-15 w-full cursor-pointer items-center gap-3 py-2.5 text-left">
                <span className="min-w-0 flex-1 text-[15px] leading-snug font-semibold">{a.title}</span>
                <span className="flex-none text-sm text-muted">{a.minutes} min</span>
                <Icon name="edit" size={18} className="flex-none text-muted" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {activities.length === 0 && (
        <Button variant="primary" size="lg" onClick={() => addSuggested.mutate(undefined)}>
          {t("Add suggested activities")}
        </Button>
      )}
      <DashedButton tone="accent" onClick={() => setEditing("new")}>
        {t("Add an activity")}
      </DashedButton>

      <Sheet open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? t("New activity") : t("Edit activity")} focusField={editing === "new"}>
        {editing && (
          <ActivityForm
            key={existing?.id ?? "new"}
            initial={existing ?? { title: "", minutes: 15, category, how: "" }}
            isNew={!existing}
            onSave={(draft) => {
              if (existing) save.mutate({ ...existing, ...draft });
              else add.mutate({ ...draft, why: "" });
              // Si cambió de tipo, la lista la sigue.
              setCategory(draft.category);
              setEditing(null);
            }}
            onDelete={() => {
              if (!existing) return;
              remove.mutate(existing.id);
              setEditing(null);
              toast.showUndo(t("“{title}” removed", { title: existing.title }), () => restore.mutate(existing.id));
            }}
          />
        )}
      </Sheet>
    </div>
  );
}

function ActivityForm({ initial, isNew, onSave, onDelete }: { initial: Draft; isNew: boolean; onSave: (draft: Draft) => void; onDelete: () => void }) {
  const [title, setTitle] = useState(initial.title);
  const [minutes, setMinutes] = useState<number | null>(initial.minutes);
  const [category, setCategory] = useState(initial.category);
  const [how, setHow] = useState(initial.how);
  const valid = title.trim() !== "" && minutes !== null;
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSave({ title: title.trim(), minutes: Math.round(minutes), category, how: how.trim() });
      }}
    >
      <HeroInput label={t("Name")} placeholder={t("Name")} tone="accent" value={title} onChange={setTitle} />
      <Stepper label={t("min")} name={t("Minutes")} value={minutes} step={5} min={5} max={300} onChange={setMinutes} />
      <ChipGroup label={t("Type")} compact value={category} onChange={setCategory} options={CATEGORIES} />
      <label className="flex flex-col gap-1.5 text-[15px] font-semibold">
        {t("How to do it")}
        <textarea rows={3} value={how} onChange={(e) => setHow(e.target.value)} className="w-full resize-none rounded-2xl bg-bg px-4 py-3 text-base font-normal text-ink" />
      </label>
      <SheetActions saveLabel={isNew ? t("Add") : t("Save")} disabled={!valid} onDelete={isNew ? undefined : onDelete} deleteLabel={t("Remove activity")} />
    </form>
  );
}
