"use client";

import { useState } from "react";
import { AddForm, Button, ChipGroup, Disclosure, EditableRow, TextAreaField, TextField, useConfirm, useToast } from "@/shared/ui";
import { useActivities, useActivityMutations, useWordMutations, useWords } from "../application/use-english";
import { CATEGORIES, type Activity, type ActivityCategory } from "../domain/activities";

/**
 * Ajustes → Inglés: editar las actividades de práctica y corregir o borrar palabras.
 * En Aprender solo se practica: marcar actividades, anotar, completar y repasar palabras.
 */
export function EnglishSettings() {
  return (
    <div className="flex flex-col gap-5">
      <ActivitiesEditor />
      <WordsEditor />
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
    if (!(await confirm({ title: `¿Quitar «${a.title}»?`, message: "Deja de aparecer para practicar. Lo que ya anotaste se conserva.", confirmLabel: "Quitar" }))) return;
    remove.mutate(a.id);
    setOpen(null);
    toast.showUndo(`«${a.title}» quitada`, () => restore.mutate(a.id));
  };

  return (
    <section aria-labelledby="english-activities" className="flex flex-col gap-2">
      <div className="flex flex-col gap-0.5">
        <h3 id="english-activities" className="text-[15px] font-semibold">
          Actividades de práctica
        </h3>
        <p className="text-[13px] text-muted">Las que aparecen en Aprender → Inglés. Tocá una para editarla.</p>
      </div>
      <ChipGroup
        label="Tipo de práctica"
        value={category}
        onChange={(c) => {
          setCategory(c);
          setOpen(null);
        }}
        options={CATEGORIES}
      />
      {activities.length === 0 && (
        <div className="flex flex-col gap-2 rounded-xl bg-bg p-3">
          <p className="text-sm text-muted">Todavía no tenés actividades. Creá las tuyas abajo o empezá con algunas sugeridas y después las ajustás.</p>
          <Button className="self-start" onClick={() => addSuggested.mutate()}>
            Agregar actividades sugeridas
          </Button>
        </div>
      )}
      {activities.length > 0 && list.length === 0 && <p className="text-sm text-muted">No hay actividades de este tipo.</p>}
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
              label="Nombre"
              defaultValue={a.title}
              onBlur={(e) => {
                const title = e.target.value.trim();
                if (title && title !== a.title) save.mutate({ ...a, title });
                else e.target.value = a.title;
              }}
            />
            <TextField
              label="Minutos"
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
              <ChipGroup label={`Tipo de ${a.title}`} value={a.category} onChange={(c) => save.mutate({ ...a, category: c })} options={CATEGORIES} />
            </div>
            <TextAreaField
              label="Cómo se hace"
              rows={3}
              defaultValue={a.how}
              onBlur={(e) => e.target.value.trim() !== a.how && save.mutate({ ...a, how: e.target.value.trim() })}
            />
            <TextField label="Para qué sirve" defaultValue={a.why} onBlur={(e) => e.target.value.trim() !== a.why && save.mutate({ ...a, why: e.target.value.trim() })} />
            <Button variant="link" className="self-start text-muted" onClick={() => removeActivity(a)}>
              Quitar actividad
            </Button>
          </div>
        </Disclosure>
      ))}
      <AddForm
        label="Actividad nueva"
        placeholder={`Nueva actividad de ${CATEGORIES.find((c) => c.value === category)?.label.toLowerCase()}`}
        onAdd={(title) => add.mutate({ title, category, minutes: 15, how: "", why: "" }, { onSuccess: (created) => setOpen(created.id) })}
      />
    </section>
  );
}

function WordsEditor() {
  const toast = useToast();
  const confirm = useConfirm();
  const { data: words } = useWords();
  const { save, remove, restore } = useWordMutations();
  if (!words) return null;

  return (
    <section aria-labelledby="english-words" className="flex flex-col gap-2">
      <div className="flex flex-col gap-0.5">
        <h3 id="english-words" className="text-[15px] font-semibold">
          Mis palabras
        </h3>
        <p className="text-[13px] text-muted">Corregí cómo se escribe una palabra o borrala. La traducción y la oración se completan en Aprender.</p>
      </div>
      {words.length === 0 && <p className="text-sm text-muted">Todavía no anotaste palabras.</p>}
      {words.map((w) => (
        <EditableRow
          key={w.id}
          label="Palabra"
          value={w.word}
          onRename={(word) => save.mutate({ ...w, word })}
          onRemove={async () => {
            if (!(await confirm({ title: `¿Borrar «${w.word}»?`, message: "Se borra de tus palabras.", confirmLabel: "Borrar" }))) return;
            remove.mutate(w.id);
            toast.showUndo(`«${w.word}» borrada`, () => restore.mutate(w.id));
          }}
        />
      ))}
    </section>
  );
}
