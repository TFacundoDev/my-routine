"use client";

import { useState } from "react";
import { cn } from "@/shared/lib/cn";
import { Button, ChipGroup, Icon } from "@/shared/ui";
import { useWords } from "../application/use-english";
import { missingLabel, wordStatus, WORD_STATUS_LABELS, type Word, type WordStatus } from "../domain/english";
import { WordEditor } from "./WordEditor";

const FILTERS: WordStatus[] = ["pending", "review", "learned"];

interface WordsPanelProps {
  /** Qué palabras se ven; null = lo que falta completar, si hay algo. */
  filter: WordStatus | null;
  onFilter: (filter: WordStatus) => void;
  onComplete: () => void;
}

/** Tus palabras: cada una con su significado, o lo que le falta. Tocar una abre su tarjeta para editarla. */
export function WordsPanel({ filter: picked, onFilter, onComplete }: WordsPanelProps) {
  const { data: words = [] } = useWords();
  const [editing, setEditing] = useState<Word | null>(null);

  const counts: Record<WordStatus, number> = { pending: 0, review: 0, learned: 0 };
  for (const w of words) counts[wordStatus(w)]++;
  // Sin elegir: lo que falta completar, si hay algo.
  const filter = picked ?? (counts.pending > 0 ? "pending" : "review");
  const filtered = words.filter((w) => wordStatus(w) === filter);
  if (words.length === 0) return null;

  return (
    <section aria-label="My words" className="flex flex-col gap-2.5">
      <ChipGroup
        label="Filter words"
        compact
        value={filter}
        onChange={onFilter}
        options={FILTERS.map((status) => ({ value: status, label: `${WORD_STATUS_LABELS[status]} ${counts[status]}` }))}
      />
      {filtered.length > 0 && (
        <ul className="flex flex-col divide-y divide-line-soft rounded-2xl bg-surface px-4">
          {filtered.map((w) => (
            <li key={w.id}>
              <WordRow word={w} onEdit={() => setEditing(w)} />
            </li>
          ))}
        </ul>
      )}
      {filter === "pending" && filtered.length > 0 && <Button onClick={onComplete}>Complete with Claude</Button>}
      <WordEditor word={editing} onClose={() => setEditing(null)} />
    </section>
  );
}

/** Un renglón: la palabra, debajo su significado (o lo que le falta) y el lápiz para editarla. */
function WordRow({ word, onEdit }: { word: Word; onEdit: () => void }) {
  const missing = missingLabel(word);
  return (
    <button type="button" aria-haspopup="dialog" onClick={onEdit} className="flex min-h-15 w-full cursor-pointer items-center justify-between gap-4 py-2.5 text-left">
      <span className="flex min-w-0 flex-col">
        <span className="text-base font-semibold break-words">{word.word}</span>
        <span className={cn("truncate text-sm", missing ? "font-semibold text-accent" : "text-muted")}>{missing ?? word.translation}</span>
      </span>
      <Icon name="edit" size={18} className="flex-none text-muted" />
    </button>
  );
}
