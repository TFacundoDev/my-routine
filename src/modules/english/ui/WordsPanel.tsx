"use client";

import { useState } from "react";
import { Button, ChipGroup, Sheet, useConfirm, useToast } from "@/shared/ui";
import { useWordMutations, useWords } from "../application/use-english";
import { wordStatus, type Word, type WordStatus } from "../domain/english";
import { CompleteWords } from "./CompleteWords";
import { WordItem } from "./WordItem";
import { WordSheet } from "./WordSheet";

/** Tres listas: las que te falta completar, las que estás practicando (son las del juego) y las aprendidas. */
export type WordFilter = WordStatus;

const FILTERS: Array<{ value: WordFilter; label: string; empty: string }> = [
  { value: "pending", label: "Incompletas", empty: "Nada para completar. Anotá una palabra arriba." },
  { value: "review", label: "Practicando", empty: "Cuando completes la traducción y tu oración, la palabra pasa acá y entra al juego." },
  { value: "learned", label: "Aprendidas", empty: "Todavía no aprendiste ninguna." },
];

interface WordsPanelProps {
  filter: WordFilter;
  onFilterChange: (filter: WordFilter) => void;
  onAdd: (text: string) => void;
}

/** Vocabulario propio: anotar, completar y editar. El juego está en Practicar. */
export function WordsPanel({ filter, onFilterChange, onAdd }: WordsPanelProps) {
  const { data: words = [] } = useWords();
  const { save, remove, restore } = useWordMutations();
  const toast = useToast();
  const confirm = useConfirm();
  const [editing, setEditing] = useState<Word | null>(null);
  const [draft, setDraft] = useState("");
  const [completing, setCompleting] = useState(false);

  const counts: Record<WordFilter, number> = { pending: 0, review: 0, learned: 0 };
  for (const w of words) counts[wordStatus(w)]++;
  const filtered = words.filter((w) => wordStatus(w) === filter);

  const deleteWord = async (w: Word) => {
    if (!(await confirm({ title: `¿Borrar «${w.word}»?`, message: "Se borra de tus palabras.", confirmLabel: "Borrar" }))) return;
    remove.mutate(w.id);
    setEditing(null);
    toast.showUndo(`«${w.word}» borrada`, () => restore.mutate(w.id));
  };
  return (
    <div className="flex flex-col gap-2">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.trim()) return;
          onAdd(draft);
          setDraft("");
        }}
      >
        <input
          aria-label="Palabra nueva"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Anotá una palabra, ej. bottleneck"
          autoCapitalize="none"
          className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3.5 text-base"
        />
        <Button type="submit" variant="primary" className="h-12" disabled={!draft.trim()}>
          Anotar
        </Button>
      </form>

      <ChipGroup
        label="Filtrar palabras"
        compact
        className="mt-1"
        value={filter}
        onChange={onFilterChange}
        options={FILTERS.map((f) => ({ value: f.value, label: `${f.label} ${counts[f.value]}` }))}
      />
      {filter === "pending" && counts.pending > 0 && (
        <Button variant="secondary" onClick={() => setCompleting(true)}>
          Completar varias con Claude
        </Button>
      )}
      {filtered.length === 0 ? (
        <p className="px-0.5 py-3 text-sm text-muted">{FILTERS.find((f) => f.value === filter)?.empty}</p>
      ) : (
        filtered.map((w) => <WordItem key={w.id} word={w} onOpen={() => setEditing(w)} />)
      )}
      <Sheet open={completing} onClose={() => setCompleting(false)} title="Completar con Claude">
        {completing && <CompleteWords words={words.filter((w) => wordStatus(w) === "pending")} onDone={() => setCompleting(false)} />}
      </Sheet>
      <WordSheet
        word={editing}
        onClose={() => setEditing(null)}
        onSave={(next) => {
          save.mutate(next);
          setEditing(null);
          const before = editing ? wordStatus(editing) : null;
          const after = wordStatus(next);
          if (before !== after) toast.show({ message: `«${next.word}» pasó a ${FILTERS.find((f) => f.value === after)?.label}` });
        }}
        onDelete={deleteWord}
      />
    </div>
  );
}
