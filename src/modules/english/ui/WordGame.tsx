"use client";

import { useState } from "react";
import { useWordMutations, useWords } from "../application/use-english";
import { practiceQueue, type Word } from "../domain/english";
import { PracticeGame } from "./PracticeGame";

/** Cuántas palabras hay para jugar (las que estás practicando). */
export function usePlayableWords(): number {
  const { data: words = [] } = useWords();
  return practiceQueue(words, Infinity).length;
}

/**
 * Juego de flashcards con las palabras que estás practicando. Se abre desde el botón de abajo a la derecha.
 * La ronda se arma al empezar: responder no cambia las tarjetas que vienen.
 */
export function WordGame({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data: words = [] } = useWords();
  const { save } = useWordMutations();
  const [round, setRound] = useState<{ id: number; words: Word[] } | null>(null);
  const ready = practiceQueue(words, Infinity).length;

  // Al abrir, arma la primera ronda (se guarda en el estado para que no cambie mientras se juega).
  if (open && round === null) {
    const queue = practiceQueue(words);
    if (queue.length) setRound({ id: 1, words: queue });
  }
  if (!open || !round) return null;

  const close = () => {
    setRound(null);
    onClose();
  };
  return (
    <PracticeGame
      key={round.id}
      words={round.words}
      onAnswer={(word, answer) => save.mutate(answer === "known" ? { ...word, learned: true } : word)}
      onPlayAgain={ready > 0 ? () => setRound({ id: round.id + 1, words: practiceQueue(words) }) : null}
      onClose={close}
    />
  );
}
