"use client";

import { useState } from "react";
import { AddForm, Button, ChipGroup, Disclosure, TextAreaField, TextField, useConfirm, useToast } from "@/shared/ui";
import { useActivities, useActivityMutations } from "../application/use-english";
import { CATEGORIES, type Activity, type ActivityCategory } from "../domain/activities";

/**
 * Ajustes → Inglés: editar las actividades de práctica.
 * Las palabras se anotan, editan y borran en Idiomas → Mis palabras.
 */
export function EnglishSettings() {
  return (
    <div className="flex flex-col gap-5">
      <ActivitiesEditor />
    </div>
  );
}

function ActivitiesEditor() {
  const toast = useToast();
  const confirm = useConfirm();
  const activities = useActivities();
  const { add, addSuggested, save, remove, restore } = useActivityMutations();
  const [category, setCategory] = useState<ActivityCategory>("listening");
  const [open, setOpen] = useState<string | null>(null);
  if (!activities) return null;
  const list = activities.filter((a) => a.category === category);

  const removeActivity = async (a: Activity) => {
    if (!(await confirm({ title: `Remove “${a.title}”?`, message: "It won't show up for practice anymore. What you've already logged is kept.", confirmLabel: "Remove" }))) return;
    remove.mutate(a.id);
    setOpen(null);
    toast.showUndo(`“${a.title}” removed`, () => restore.mutate(a.id));
  };

  return (
    <section aria-labelledby="english-activities" className="flex flex-col gap-2">
      <div className="flex flex-col gap-0.5">
        <h3 id="english-activities" className="text-[15px] font-semibold">
          Practice activities
        </h3>
        <p className="text-[13px] text-muted">The ones in Languages. Tap one to edit it.</p>
      </div>
      <ChipGroup
        label="Practice type"
        value={category}
        onChange={(c) => {
          setCategory(c);
          setOpen(null);
        }}
        options={CATEGORIES}
      />
      {activities.length === 0 && (
        <div className="flex flex-col gap-2 rounded-xl bg-bg p-3">
          <p className="text-sm text-muted">No activities yet. Create your own below, or start with some suggestions and adjust them later.</p>
          <Button className="self-start" onClick={() => addSuggested.mutate(undefined)}>
            Add suggested activities
          </Button>
        </div>
      )}
      {activities.length > 0 && list.length === 0 && <p className="text-sm text-muted">No activities of this type.</p>}
      {list.map((a) => (
        <Disclosure
          key={a.id}
          open={open === a.id}
          onToggle={() => setOpen((id) => (id === a.id ? null : a.id))}
          header={
            <span className="flex items-baseline justify-between gap-2.5">
              <span className="text-[15px] font-semibold">{a.title}</span>
              <span className="whitespace-nowrap text-[13px] text-muted">{a.minutes} min</span>
            </span>
          }
        >
          {/* key con updatedAt: si se deshace o cambia desde afuera, los campos muestran el valor nuevo. */}
          <div key={a.updatedAt} className="flex flex-col gap-2">
            <TextField
              label="Name"
              defaultValue={a.title}
              onBlur={(e) => {
                const title = e.target.value.trim();
                if (title && title !== a.title) save.mutate({ ...a, title });
                else e.target.value = a.title;
              }}
            />
            <TextField
              label="Minutes"
              inputMode="numeric"
              defaultValue={String(a.minutes)}
              onBlur={(e) => {
                const minutes = Math.round(Number(e.target.value));
                if (Number.isFinite(minutes) && minutes > 0 && minutes !== a.minutes) save.mutate({ ...a, minutes });
                else e.target.value = String(a.minutes);
              }}
            />
            <div className="flex flex-col gap-1 text-[13px] font-medium text-muted">
              Tipo
              <ChipGroup label={`Type of ${a.title}`} value={a.category} onChange={(c) => save.mutate({ ...a, category: c })} options={CATEGORIES} />
            </div>
            <TextAreaField
              label="How to do it"
              rows={3}
              defaultValue={a.how}
              onBlur={(e) => e.target.value.trim() !== a.how && save.mutate({ ...a, how: e.target.value.trim() })}
            />
            <TextField label="What it's for" defaultValue={a.why} onBlur={(e) => e.target.value.trim() !== a.why && save.mutate({ ...a, why: e.target.value.trim() })} />
            <Button variant="link" className="self-start text-muted" onClick={() => removeActivity(a)}>
              Remove activity
            </Button>
          </div>
        </Disclosure>
      ))}
      <AddForm
        label="Actividad nueva"
        placeholder={`New “${CATEGORIES.find((c) => c.value === category)?.label}” activity`}
        onAdd={(title) => add.mutate({ title, category, minutes: 15, how: "", why: "" }, { onSuccess: (created) => setOpen(created.id) })}
      />
    </section>
  );
}
