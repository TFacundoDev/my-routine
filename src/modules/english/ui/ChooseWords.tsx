"use client";

import { useState } from "react";
import { Button, ChipGroup } from "@/shared/ui";
import { useWords } from "../application/use-english";
import { practiceQueue, SUGGESTED_WORDS, wordStatus, type Word } from "../domain/english";
import { WordEditor } from "./WordEditor";
import { WordPicker } from "./WordPicker";
import { WordRow } from "./WordsPanel";

const REPEATS = [1, 2, 4];

/**
 * Elegir con qué palabras jugar: se tocan las que querés y abajo está el botón para empezar.
 * Las que no están completas también se ven, para completarlas ahí mismo.
 */
export function ChooseWords({ onStart }: { onStart: (ids: string[], repeats: number) => void }) {
  const { data: words = [] } = useWords();
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [repeats, setRepeats] = useState(1);
  const [editing, setEditing] = useState<Word | null>(null);
  const ready = practiceQueue(words, Infinity);
  const incomplete = words.filter((w) => wordStatus(w) === "pending");
  // Una elegida se pudo borrar o completar mientras tanto: solo cuentan las que se pueden jugar.
  const chosen = ready.filter((w) => selected.has(w.id));

  return (
    <div className="flex flex-col gap-5">
      <section aria-label="Ready to play" className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[15px] font-semibold">Tap the words you want</p>
          <button
            type="button"
            onClick={() => setSelected(chosen.length > 0 ? new Set() : new Set(ready.slice(0, SUGGESTED_WORDS).map((w) => w.id)))}
            className="min-h-10 flex-none cursor-pointer px-1 text-sm font-semibold text-accent"
          >
            {chosen.length > 0 ? "Clear" : `Pick ${Math.min(SUGGESTED_WORDS, ready.length)} for me`}
          </button>
        </div>
        <WordPicker words={ready} selected={selected} onChange={setSelected} />
      </section>

      {incomplete.length > 0 && (
        <section aria-label="Not ready yet" className="flex flex-col gap-1">
          <p className="text-[15px] font-semibold">Not ready yet</p>
          <p className="text-sm text-muted">Add the meaning and a sentence to play with them.</p>
          <ul className="flex flex-col divide-y divide-line-soft">
            {incomplete.map((w) => (
              <li key={w.id}>
                <WordRow word={w} onEdit={() => setEditing(w)} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Siempre a la vista, aunque la lista sea larga. */}
      <div className="sticky -bottom-8 -mx-5 -mb-8 flex flex-col gap-3 border-t border-line-soft bg-surface px-5 pt-3 pb-6 sm:-bottom-6 sm:-mb-6 sm:rounded-b-3xl">
        <div className="flex items-center gap-3">
          <span className="flex-none text-sm font-semibold">Show each word</span>
          <ChipGroup
            label="Show each word"
            compact
            className="flex-1"
            value={repeats}
            onChange={setRepeats}
            options={REPEATS.map((n) => ({ value: n, label: n === 1 ? "Once" : `${n} times` }))}
          />
        </div>
        <Button
          variant="primary"
          size="lg"
          disabled={chosen.length === 0}
          onClick={() =>
            onStart(
              chosen.map((w) => w.id),
              repeats,
            )
          }
        >
          {chosen.length === 0 ? "Choose at least one word" : `Play with ${chosen.length} ${chosen.length === 1 ? "word" : "words"}`}
        </Button>
      </div>

      <WordEditor
        word={editing}
        onClose={() => setEditing(null)}
        // Recién completada, queda elegida.
        onSaved={(w) => wordStatus(w) === "review" && setSelected((ids) => new Set(ids).add(w.id))}
      />
    </div>
  );
}
