"use client";

import { useState } from "react";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Button, ChipGroup, Icon } from "@/shared/ui";
import { SortableList } from "@/shared/ui/SortableList";
import { useWordMutations, useWords } from "../application/use-english";
import { missingLabel, moveWord, wordStatus, WORD_STATUS_LABELS, type Word, type WordStatus } from "../domain/english";
import { SpeakButton } from "./SpeakButton";
import { WordEditor } from "./WordEditor";

const FILTERS: WordStatus[] = ["pending", "review", "learned"];

interface WordsPanelProps {
  /** Qué palabras se ven; null = lo que falta completar, si hay algo. */
  filter: WordStatus | null;
  onFilter: (filter: WordStatus) => void;
  onComplete: () => void;
}

/**
 * Tus palabras: cada una con su significado, o lo que le falta. Tocar una abre su tarjeta para editarla; mantenerla apretada
 * y arrastrarla cambia su prioridad: las de arriba salen primero en el juego.
 */
export function WordsPanel({ filter: picked, onFilter, onComplete }: WordsPanelProps) {
  const { data: words = [] } = useWords();
  const { saveOrder } = useWordMutations();
  const [editing, setEditing] = useState<Word | null>(null);

  const counts: Record<WordStatus, number> = { pending: 0, review: 0, learned: 0 };
  for (const w of words) counts[wordStatus(w)]++;
  // Sin elegir: lo que falta completar, si hay algo.
  const filter = picked ?? (counts.pending > 0 ? "pending" : "review");
  const filtered = words.filter((w) => wordStatus(w) === filter);
  if (words.length === 0) return null;

  return (
    <section aria-label={t("My words")} className="flex flex-col gap-2.5">
      <ChipGroup
        label={t("Filter words")}
        compact
        value={filter}
        onChange={onFilter}
        options={FILTERS.map((status) => ({ value: status, label: `${WORD_STATUS_LABELS[status]} ${counts[status]}` }))}
      />
      {filtered.length > 0 && (
        <SortableList
          items={filtered}
          onMove={(fromId, toId) => {
            const changed = moveWord(filtered, fromId, toId);
            if (changed.length > 0) saveOrder.mutate(changed);
          }}
          className="divide-y divide-line-soft rounded-2xl bg-surface [&>li]:bg-surface [&>li]:px-4 [&>li]:ring-accent [&>li:first-child]:rounded-t-2xl [&>li:last-child]:rounded-b-2xl"
        >
          {(w, drag) => (
            <li {...drag}>
              <WordRow word={w} onEdit={() => setEditing(w)} />
            </li>
          )}
        </SortableList>
      )}
      {filter === "pending" && filtered.length > 0 && <Button onClick={onComplete}>{t("Complete with Claude")}</Button>}
      <WordEditor word={editing} onClose={() => setEditing(null)} />
    </section>
  );
}

/** Un renglón: el parlante para escucharla, la palabra, debajo su significado (o lo que le falta) y el lápiz para editarla. */
function WordRow({ word, onEdit }: { word: Word; onEdit: () => void }) {
  const missing = missingLabel(word);
  return (
    <div className="flex items-center gap-1.5">
      <SpeakButton text={word.word} className="-ml-2.5 text-accent" />
      <button type="button" aria-haspopup="dialog" onClick={onEdit} className="flex min-h-15 min-w-0 flex-1 cursor-pointer items-center justify-between gap-4 py-2.5 text-left">
        <span className="flex min-w-0 flex-col">
          <span className="text-base font-semibold break-words">{word.word}</span>
          <span className={cn("truncate text-sm", missing ? "font-semibold text-accent" : "text-muted")}>{missing ?? word.translation}</span>
        </span>
        <Icon name="edit" size={18} className="flex-none text-muted" />
      </button>
    </div>
  );
}
