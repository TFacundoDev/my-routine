"use client";

import { useState } from "react";
import { Button } from "@/shared/ui";
import { useWords } from "../application/use-english";
import { DRILL_REPEATS, DRILL_WORDS, practiceQueue } from "../domain/english";
import { WordPicker } from "./WordPicker";

/** Elegir las palabras de la práctica intensiva; arrancan marcadas las que hace más que no tocás. */
export function DrillSetup({ onStart }: { onStart: (ids: string[]) => void }) {
  const { data: words = [] } = useWords();
  const playable = practiceQueue(words, Infinity);
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set(practiceQueue(words, DRILL_WORDS).map((w) => w.id)));
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted">
        Elegí hasta {DRILL_WORDS}. Cada una pasa {DRILL_REPEATS} veces, mezcladas.
      </p>
      <WordPicker words={playable} selected={selected} max={DRILL_WORDS} onChange={setSelected} />
      <Button variant="primary" size="lg" disabled={selected.size === 0} onClick={() => onStart([...selected])}>
        Empezar con {selected.size} {selected.size === 1 ? "palabra" : "palabras"}
      </Button>
    </div>
  );
}
