"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/shared/lib/cn";
import { Button, Icon, useToast } from "@/shared/ui";
import { useLearning, useLearningActions, useSeenItems, useStudyDay, useToggleStudy, type StudyBlockRef } from "../application/use-learning";
import { inProgress, sortItems, topicProgress, topicsIn, type LearningNote, type StudyLog, type TopicItem } from "../domain/learning";
import { ConceptTag } from "./ConceptTag";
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
  // Para animar hacia dónde vas: al selector entra desde la derecha, al volver desde la izquierda.
  const [returned, setReturned] = useState(false);
  if (!data || !day) return null;

  if (picking) {
    return (
      <div className="animate-[step-forward_220ms_ease-out]">
        <ConceptPicker
          date={date}
          block={block}
          onDone={() => {
            setPicking(false);
            setReturned(true);
          }}
        />
      </div>
    );
  }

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
    <div className={cn("flex flex-col gap-4", returned && "animate-[step-back_220ms_ease-out]")}>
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
              <DoneRow key={e.log.id} title={e.title} context={e.context} onRemove={() => toggle.mutate({ target: e.log.target, refId: e.log.refId })} />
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
              <QuickChip key={item.id} label={item.title} hint={topic.name} picked={isLogged("item", item.id)} onClick={() => toggle.mutate({ target: "item", refId: item.id })} />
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
                onSelect: () => void actions.noteToConcept.mutateAsync({ note: saving, topicId: t.id }).then(() => toast.show({ message: `Guardado en ${t.name}` })),
              }))
            : []
        }
      />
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
        "flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-left transition-[background-color,border-color,transform] duration-200 active:scale-95",
        picked ? "border-ok bg-ok-soft" : "border-line bg-surface",
      )}
    >
      {picked && <Icon name="check" size={14} strokeWidth={3} className="flex-none animate-[check-in_180ms_ease-out] text-ok" />}
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="truncate text-sm font-semibold">{label}</span>
        <span className="truncate text-[11px] text-muted">{hint}</span>
      </span>
    </button>
  );
}

/** Buscar cualquier concepto de tus temas para marcarlo como hecho hoy. */
/**
 * Elegir conceptos de tus temas en pasos: categoría → tema → conceptos (podés marcar varios).
 * Si no usás categorías arranca en los temas. El buscador encuentra conceptos de cualquier tema.
 */
function ConceptPicker({ date, block, onDone }: { date: string; block?: StudyBlockRef; onDone: () => void }) {
  const { data } = useLearning();
  const day = useStudyDay(date, block);
  const toggle = useToggleStudy(date, block?.id);
  const actions = useLearningActions();
  const seen = useSeenItems(date);
  // undefined = todavía no elegiste categoría; null = "Sin categoría".
  const [categoryId, setCategoryId] = useState<string | null | undefined>(undefined);
  const [topicId, setTopicId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [forward, setForward] = useState(true);
  if (!data || !day) return null;

  const logged = new Set(day.entries.filter((e) => e.log.target === "item").map((e) => e.log.refId));
  const pickedIn = (topic: string) => data.items.filter((i) => i.topicId === topic && logged.has(i.id)).length;
  const conceptsOf = (topic: string) => sortItems(data.items.filter((i) => i.topicId === topic));
  const uncategorized = topicsIn(data.topics, null);
  const usesCategories = data.categories.length > 0;
  const groups = [
    ...data.categories.map((c) => ({ id: c.id as string | null, name: c.name, topics: topicsIn(data.topics, c.id) })),
    ...(uncategorized.length > 0 ? [{ id: null, name: "Sin categoría", topics: uncategorized }] : []),
  ].filter((g) => g.topics.length > 0);

  const topic = data.topics.find((t) => t.id === topicId);
  const group = groups.find((g) => g.id === categoryId);
  const step: "categories" | "topics" | "concepts" = topic ? "concepts" : usesCategories && categoryId === undefined ? "categories" : "topics";
  const topicsShown = usesCategories ? (group?.topics ?? []) : uncategorized;
  const q = query.trim().toLowerCase();
  const found = q ? data.items.filter((i) => i.title.toLowerCase().includes(q)).slice(0, 30) : [];
  const total = logged.size;
  const row = (c: TopicItem, hint: string) => (
    <ConceptRow
      key={c.id}
      item={c}
      hint={hint}
      seen={seen?.get(c.id)}
      picked={logged.has(c.id)}
      onToggle={() => toggle.mutate({ target: "item", refId: c.id })}
      onLearned={(learned) => actions.saveItem.mutate({ ...c, status: learned ? 2 : 1 })}
    />
  );

  const back = () => {
    setForward(false);
    if (topic) setTopicId(null);
    else if (usesCategories && categoryId !== undefined) setCategoryId(undefined);
    else onDone();
  };
  const go = (fn: () => void) => {
    setForward(true);
    fn();
  };
  const crumbs = [usesCategories && group ? group.name : null, topic?.name ?? null].filter(Boolean).join(" › ");

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={back}
          aria-label={step === "categories" || (step === "topics" && !usesCategories) ? "Volver al bloque" : "Volver"}
          className="-ml-2 flex size-10 flex-none cursor-pointer items-center justify-center rounded-xl text-muted transition-colors hover:bg-line-soft hover:text-ink"
        >
          <Icon name="chevronLeft" size={20} />
        </button>
        <div className="flex min-w-0 flex-col">
          <h3 className="text-[15px] font-semibold">Marcar lo que estudiaste</h3>
          {crumbs && <p className="truncate text-xs text-muted">{crumbs}</p>}
        </div>
      </div>
      <label className="relative block">
        <span className="sr-only">Buscar un concepto</span>
        <Icon name="search" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar un concepto"
          className="h-11 w-full rounded-xl border border-line bg-surface pl-10 pr-3 text-base text-ink placeholder:text-muted"
        />
      </label>

      {q ? (
        found.length === 0 ? (
          <p className="py-2 text-sm text-muted">No hay conceptos con «{query.trim()}».</p>
        ) : (
          <ul className="flex flex-col gap-1.5">{found.map((c) => row(c, data.topics.find((t) => t.id === c.topicId)?.name ?? ""))}</ul>
        )
      ) : (
        <>
          <div
            key={`${step}:${categoryId ?? ""}:${topicId ?? ""}`}
            className={cn("flex flex-col gap-3", forward ? "animate-[step-forward_200ms_ease-out]" : "animate-[step-back_200ms_ease-out]")}
          >
            {step === "categories" && (
              <>
                <p className="text-[13px] font-semibold uppercase tracking-wide text-muted">Categorías</p>
                <ul className="flex flex-col gap-1.5">
                  {groups.map((g) => {
                    const picked = g.topics.reduce((n, t) => n + pickedIn(t.id), 0);
                    return (
                      <NavRow
                        key={g.id ?? "none"}
                        title={g.name}
                        hint={`${g.topics.length} ${g.topics.length === 1 ? "tema" : "temas"}`}
                        picked={picked}
                        onClick={() => go(() => setCategoryId(g.id))}
                      />
                    );
                  })}
                </ul>
              </>
            )}

            {step === "topics" && (
              <ul className="flex flex-col gap-1.5">
                {topicsShown.length === 0 && <p className="text-sm text-muted">Todavía no tenés temas acá.</p>}
                {topicsShown.map((t) => {
                  const { learned, total: n } = topicProgress(data.items.filter((i) => i.topicId === t.id));
                  return (
                    <NavRow
                      key={t.id}
                      title={t.name}
                      hint={n === 0 ? "Sin conceptos" : `${learned} de ${n} ${n === 1 ? "aprendido" : "aprendidos"}`}
                      picked={pickedIn(t.id)}
                      onClick={() => go(() => setTopicId(t.id))}
                    />
                  );
                })}
              </ul>
            )}

            {step === "concepts" && topic && (
              <ul className="flex flex-col gap-1.5">
                {conceptsOf(topic.id).length === 0 && <p className="text-sm text-muted">Este tema todavía no tiene conceptos.</p>}
                {conceptsOf(topic.id).map((c) => row(c, ""))}
              </ul>
            )}
          </div>
        </>
      )}

      <Button variant={total > 0 ? "primary" : "secondary"} onClick={onDone} className="mt-1">
        {total === 0 ? "Listo" : `Listo · ${total} ${total === 1 ? "marcado" : "marcados"}`}
      </Button>
    </div>
  );
}

/** Fila que lleva al siguiente paso (categoría o tema), con cuántos marcaste adentro. */
function NavRow({ title, hint, picked, onClick }: { title: string; hint: string; picked: number; onClick: () => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2 text-left transition-[background-color,transform] duration-150 hover:bg-line-soft active:scale-[0.98]"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[15px] font-semibold">{title}</span>
          <span className="text-xs text-muted">{hint}</span>
        </span>
        {picked > 0 && <span className="animate-[check-in_180ms_ease-out] rounded-full bg-ok-soft px-2 py-0.5 text-xs font-semibold text-ok">{picked} hoy</span>}
        <Icon name="chevronRight" size={18} className="flex-none text-muted" />
      </button>
    </li>
  );
}

/** Concepto para marcar o desmarcar como estudiado hoy; marcado, se puede dar por aprendido ahí mismo. */
function ConceptRow({
  item,
  hint,
  seen,
  picked,
  onToggle,
  onLearned,
}: {
  item: TopicItem;
  hint: string;
  seen: string | undefined;
  picked: boolean;
  onToggle: () => void;
  onLearned: (learned: boolean) => void;
}) {
  const learned = item.status === 2;
  return (
    <li className={cn("flex flex-col rounded-xl border transition-colors duration-200", picked ? "border-ok bg-ok-soft" : "border-line bg-surface")}>
      <button type="button" aria-pressed={picked} onClick={onToggle} className="flex min-h-12 w-full cursor-pointer items-center gap-3 px-3 py-2 text-left active:scale-[0.98]">
        <span
          className={cn(
            "flex size-6 flex-none items-center justify-center rounded-md border-2 transition-colors duration-200",
            picked ? "border-ok bg-ok text-white" : "border-line",
          )}
        >
          {picked && <Icon name="check" size={14} strokeWidth={3} className="animate-[check-in_180ms_ease-out]" />}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-sm font-medium">{item.title}</span>
          {hint && <span className="text-xs text-muted">{hint}</span>}
        </span>
        <ConceptTag status={item.status} seen={seen} />
      </button>
      {picked && (
        <button
          type="button"
          aria-pressed={learned}
          onClick={() => onLearned(!learned)}
          className="min-h-10 cursor-pointer self-start px-12 pb-1 text-left text-xs font-semibold text-accent"
        >
          {learned ? "Todavía lo estoy aprendiendo" : "Ya lo aprendí"}
        </button>
      )}
    </li>
  );
}
