"use client";

import { useState } from "react";
import { Button, ChipGroup, useToast, useConfirm } from "@/shared/ui";
import { useWordMutations, useWords } from "../application/use-english";
import { practiceQueue, wordStatus, type Word, type WordStatus } from "../domain/english";
import { PracticeCard } from "./PracticeCard";
import { WordItem } from "./WordItem";

const FILTERS: Array<{ value: WordStatus; label: string }> = [
  { value: "pending", label: "Pendientes" },
  { value: "review", label: "Repasar" },
  { value: "learned", label: "Aprendidas" },
];

interface WordsPanelProps {
  filter: WordStatus;
  onFilterChange: (filter: WordStatus) => void;
  onAdd: (text: string) => void;
}

/** Vocabulario propio: completar, repasar y practicar con tarjetas. */
export function WordsPanel({ filter, onFilterChange, onAdd }: WordsPanelProps) {
  const toast = useToast();
  const confirm = useConfirm();
  const { data: words = [] } = useWords();
  const { save, remove, restore } = useWordMutations();
  const [openWord, setOpenWord] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  // La lista se congela al empezar: marcar "La sabía" no debe reordenar las tarjetas.
  const [practiceWords, setPracticeWords] = useState<Word[] | null>(null);

  const counts = { pending: 0, review: 0, learned: 0 } satisfies Record<WordStatus, number>;
  for (const w of words) counts[wordStatus(w)]++;
  const filtered = words.filter((w) => wordStatus(w) === filter);
  const queue = practiceQueue(words);

  if (practiceWords) {
    return (
      <div className="w-full">
        <PracticeCard queue={practiceWords} onKnew={(w) => save.mutate({ ...w, learned: true })} onClose={() => setPracticeWords(null)} />
      </div>
    );
  }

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

      <div className="flex items-center justify-between gap-3 rounded-2xl bg-surface px-3.5 py-3">
        <span className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold">Repaso con tarjetas</span>
          <span className="text-[13px] text-muted">
            {queue.length === 0 ? "Traducí una palabra para empezar" : `${queue.length} ${queue.length === 1 ? "palabra lista" : "palabras listas"}`}
          </span>
        </span>
        <Button variant="accent" disabled={queue.length === 0} onClick={() => setPracticeWords(queue)}>
          Practicar
        </Button>
      </div>

      <ChipGroup
        label="Filtrar palabras"
        className="mt-1"
        value={filter}
        onChange={(f) => {
          onFilterChange(f);
          setOpenWord(null);
        }}
        options={FILTERS.map((f) => ({ value: f.value, label: `${f.label} ${counts[f.value]}` }))}
      />
      {filtered.length === 0 ? (
        <p className="px-0.5 py-3 text-sm text-muted">{filter === "pending" ? "Nada pendiente." : filter === "review" ? "Nada para repasar." : "Todavía no aprendiste ninguna."}</p>
      ) : (
        filtered.map((w) => (
          <WordItem
            key={w.id}
            word={w}
            open={openWord === w.id}
            onToggle={() => setOpenWord((id) => (id === w.id ? null : w.id))}
            onSave={(next) => save.mutate(next)}
            onDiscard={async () => {
              if (!(await confirm({ title: `¿Descartar «${w.word}»?`, message: "Se borra de tus palabras.", confirmLabel: "Descartar" }))) return;
              remove.mutate(w.id);
              setOpenWord(null);
              toast.showUndo(`«${w.word}» descartada`, () => restore.mutate(w.id));
            }}
          />
        ))
      )}
    </div>
  );
}
