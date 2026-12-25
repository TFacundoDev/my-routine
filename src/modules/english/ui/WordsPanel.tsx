"use client";

import { useState } from "react";
import { Button, ChipGroup, useConfirm, useToast } from "@/shared/ui";
import { useWordMutations, useWords } from "../application/use-english";
import { wordStatus, type Word, type WordStatus } from "../domain/english";
import { WordSheet } from "./WordSheet";

const FILTERS: Array<{ value: WordStatus; label: string }> = [
  { value: "pending", label: "Incomplete" },
  { value: "review", label: "Practicing" },
  { value: "learned", label: "Learned" },
];

/** Tus palabras, como en un diccionario: la palabra y su traducción en un renglón. Tocar una la edita. */
export function WordsPanel({ onComplete }: { onComplete: () => void }) {
  const { data: words = [] } = useWords();
  const { save, remove, restore } = useWordMutations();
  const toast = useToast();
  const confirm = useConfirm();
  const [editing, setEditing] = useState<Word | null>(null);
  const [picked, setPicked] = useState<WordStatus | null>(null);

  const counts: Record<WordStatus, number> = { pending: 0, review: 0, learned: 0 };
  for (const w of words) counts[wordStatus(w)]++;
  // Sin elegir: lo que falta completar, si hay algo.
  const filter = picked ?? (counts.pending > 0 ? "pending" : "review");
  const filtered = words.filter((w) => wordStatus(w) === filter);
  if (words.length === 0) return null;

  const deleteWord = async (w: Word) => {
    if (!(await confirm({ title: `Delete “${w.word}”?`, message: "It will be removed from your words.", confirmLabel: "Delete" }))) return;
    remove.mutate(w.id);
    setEditing(null);
    toast.showUndo(`“${w.word}” deleted`, () => restore.mutate(w.id));
  };

  return (
    <section aria-label="My words" className="flex flex-col gap-2.5">
      <ChipGroup label="Filter words" compact value={filter} onChange={setPicked} options={FILTERS.map((f) => ({ value: f.value, label: `${f.label} ${counts[f.value]}` }))} />
      {filtered.length > 0 && (
        <ul className="flex flex-col divide-y divide-line-soft rounded-2xl bg-surface px-4">
          {filtered.map((w) => (
            <li key={w.id}>
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => setEditing(w)}
                className="flex min-h-13 w-full cursor-pointer items-baseline justify-between gap-4 py-3.5 text-left"
              >
                <span className="min-w-0 text-base font-semibold break-words">{w.word}</span>
                <span className="min-w-0 truncate text-sm text-muted">{w.translation}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {filter === "pending" && filtered.length > 0 && <Button onClick={onComplete}>Complete with Claude</Button>}
      <WordSheet
        word={editing}
        onClose={() => setEditing(null)}
        onSave={(next) => {
          save.mutate(next);
          setEditing(null);
          const before = editing ? wordStatus(editing) : null;
          const after = wordStatus(next);
          if (before !== after) toast.show({ message: `“${next.word}” moved to ${FILTERS.find((f) => f.value === after)?.label}` });
        }}
        onDelete={deleteWord}
      />
    </section>
  );
}
