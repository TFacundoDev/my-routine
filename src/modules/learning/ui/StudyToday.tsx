"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/shared/lib/cn";
import { Button, Icon, Sheet, useToast } from "@/shared/ui";
import { useLearning, useLearningActions, useStudyDay, useToggleStudy, type StudyBlockRef } from "../application/use-learning";
import { inProgress, STATUS_LABELS, type LearningNote, type StudyLog } from "../domain/learning";
import { OptionsSheet } from "./OptionsSheet";

/**
 * Lo que hiciste hoy en el bloque de aprendizaje.
 * Se puede escribir libre (queda como nota del día, y si querés la pasás a un tema),
 * marcar rápido lo que tenés en curso o un proyecto, o buscar cualquier concepto de tus temas.
 */
export function StudyToday({ date, block }: { date: string; block?: StudyBlockRef }) {
  const { data } = useLearning();
  const day = useStudyDay(date, block);
  const toggle = useToggleStudy(date, block?.id);
  const actions = useLearningActions();
  const toast = useToast();
  const [text, setText] = useState("");
  const [saving, setSaving] = useState<LearningNote | null>(null);
  const [picking, setPicking] = useState(false);
  if (!data || !day) return null;

  const logged = new Set(day.entries.map((e) => `${e.log.target}:${e.log.refId}`));
  const isLogged = (target: StudyLog["target"], id: string) => logged.has(`${target}:${id}`);
  const doing = inProgress(data.topics, data.items).flatMap((g) => g.items.map((item) => ({ item, topic: g.topic })));
  const nothingYet = day.entries.length === 0 && day.notes.length === 0;

  const addNote = () => {
    const value = text.trim();
    if (!value) return;
    actions.addNote.mutate({ date, text: value, ...(block ? { blockId: block.id } : {}) });
    setText("");
  };

  return (
    <div className="flex flex-col gap-4">
      <form
        className="flex flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          addNote();
        }}
      >
        <label htmlFor="study-note" className="text-[15px] font-semibold">
          ¿Qué aprendiste o hiciste hoy?
        </label>
        <div className="flex gap-2">
          <input
            id="study-note"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ej. entendí cómo funcionan los índices"
            className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-[15px]"
          />
          <Button type="submit" variant="primary" className="h-12" disabled={!text.trim()}>
            Anotar
          </Button>
        </div>
      </form>

      {!nothingYet && (
        <section className="flex flex-col gap-1.5" aria-label="Lo que hiciste hoy">
          <h3 className="text-[13px] font-bold tracking-wider text-muted uppercase">Hoy</h3>
          <ul className="flex flex-col divide-y divide-line-soft rounded-xl bg-bg">
            {day.entries.map((e) => (
              <DoneRow
                key={e.log.id}
                title={e.title}
                context={e.context}
                onRemove={() => toggle.mutate({ target: e.log.target, refId: e.log.refId })}
              />
            ))}
            {day.notes.map((note) => (
              <DoneRow
                key={note.id}
                title={note.text}
                context="Nota del día"
                action={data.topics.length > 0 ? { label: "Guardar en un tema", onClick: () => setSaving(note) } : undefined}
                onRemove={() => {
                  actions.deleteNote.mutate(note.id);
                  toast.showUndo("Nota borrada", () => actions.restore.mutate({ kind: "note", id: note.id }));
                }}
              />
            ))}
          </ul>
        </section>
      )}

      {(doing.length > 0 || data.projects.length > 0) && (
        <section className="flex flex-col gap-1.5" aria-label="Marcar rápido">
          <h3 className="text-[13px] font-bold tracking-wider text-muted uppercase">Marcar rápido</h3>
          <div className="flex flex-wrap gap-1.5">
            {doing.map(({ item, topic }) => (
              <QuickChip
                key={item.id}
                label={item.title}
                hint={topic.name}
                picked={isLogged("item", item.id)}
                onClick={() => toggle.mutate({ target: "item", refId: item.id })}
              />
            ))}
            {data.projects.map((p) => (
              <QuickChip key={p.id} label={p.name} hint="Proyecto" picked={isLogged("project", p.id)} onClick={() => toggle.mutate({ target: "project", refId: p.id })} />
            ))}
          </div>
        </section>
      )}

      {data.topics.length > 0 ? (
        <Button variant="link" className="self-start" onClick={() => setPicking(true)}>
          Elegir otro concepto de mis temas
        </Button>
      ) : (
        <p className="text-[13px] text-muted">
          Para marcar conceptos, creá temas en{" "}
          <Link href="/aprender/programacion" className="font-semibold text-accent">
            Aprender
          </Link>
          .
        </p>
      )}

      <OptionsSheet
        title={saving ? `Guardar «${saving.text}» en…` : ""}
        open={saving !== null}
        onClose={() => setSaving(null)}
        options={
          saving
            ? data.topics.map((t) => ({
                label: t.name,
                hint: "Queda como concepto aprendido de ese tema.",
                onSelect: () =>
                  void actions.noteToConcept.mutateAsync({ note: saving, topicId: t.id }).then(() => toast.show({ message: `Guardado en ${t.name}` })),
              }))
            : []
        }
      />
      <Sheet open={picking} onClose={() => setPicking(false)} title="Elegir un concepto">
        {picking && <ConceptPicker date={date} block={block} />}
      </Sheet>
    </div>
  );
}

function DoneRow({ title, context, action, onRemove }: { title: string; context: string; action?: { label: string; onClick: () => void }; onRemove: () => void }) {
  return (
    <li className="flex items-center gap-2 py-1 pr-1 pl-3">
      <Icon name="check" size={16} strokeWidth={2.5} className="flex-none text-ok" />
      <span className="flex min-w-0 flex-1 flex-col py-1">
        <span className="text-sm font-semibold break-words">{title}</span>
        <span className="text-xs text-muted">
          {context}
          {action && (
            <>
              {" · "}
              <button type="button" onClick={action.onClick} className="cursor-pointer font-semibold text-accent">
                {action.label}
              </button>
            </>
          )}
        </span>
      </span>
      <button type="button" aria-label={`Quitar ${title} de hoy`} onClick={onRemove} className="flex size-11 flex-none cursor-pointer items-center justify-center text-muted">
        <Icon name="close" size={16} />
      </button>
    </li>
  );
}

function QuickChip({ label, hint, picked, onClick }: { label: string; hint: string; picked: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={picked}
      onClick={onClick}
      className={cn(
        "flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-left",
        picked ? "border-ok bg-ok-soft" : "border-line bg-surface",
      )}
    >
      {picked && <Icon name="check" size={14} strokeWidth={3} className="flex-none text-ok" />}
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="truncate text-sm font-semibold">{label}</span>
        <span className="truncate text-[11px] text-muted">{hint}</span>
      </span>
    </button>
  );
}

/** Buscar cualquier concepto de tus temas para marcarlo como hecho hoy. */
function ConceptPicker({ date, block }: { date: string; block?: StudyBlockRef }) {
  const { data } = useLearning();
  const day = useStudyDay(date, block);
  const toggle = useToggleStudy(date, block?.id);
  const [topicId, setTopicId] = useState<string | null>(null);
  if (!data || !day) return null;
  const topic = data.topics.find((t) => t.id === topicId) ?? data.topics[0];
  const concepts = topic ? data.items.filter((i) => i.topicId === topic.id) : [];
  const logged = new Set(day.entries.filter((e) => e.log.target === "item").map((e) => e.log.refId));

  return (
    <div className="flex flex-col gap-3">
      {data.topics.length > 1 && (
        <label className="flex flex-col gap-1 text-[13px] font-medium text-muted">
          Tema
          <select value={topic?.id ?? ""} onChange={(e) => setTopicId(e.target.value)} className="h-11 rounded-xl border border-line bg-surface px-3 text-base text-ink">
            {data.topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {concepts.length === 0 && <p className="text-sm text-muted">Este tema todavía no tiene conceptos.</p>}
      <ul className="flex max-h-80 flex-col gap-1.5 overflow-y-auto">
        {concepts.map((c) => {
          const picked = logged.has(c.id);
          return (
            <li key={c.id}>
              <button
                type="button"
                aria-pressed={picked}
                onClick={() => toggle.mutate({ target: "item", refId: c.id })}
                className={cn("flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-left", picked ? "border-ok bg-ok-soft" : "border-line bg-surface")}
              >
                <span className={cn("flex size-6 flex-none items-center justify-center rounded-md border-2", picked ? "border-ok bg-ok text-white" : "border-line")}>
                  {picked && <Icon name="check" size={14} strokeWidth={3} />}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-medium">{c.title}</span>
                  <span className="text-xs text-muted">{STATUS_LABELS[c.status]}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
