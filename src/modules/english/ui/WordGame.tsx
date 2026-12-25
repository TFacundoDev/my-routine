"use client";

import { useState } from "react";
import { useWordMutations, useWords } from "../application/use-english";
import { drillCards, practiceQueue, type Word } from "../domain/english";
import { PracticeGame } from "./PracticeGame";

/** Cuántas palabras hay para jugar (las que estás practicando). */
export function usePlayableWords(): number {
  const { data: words = [] } = useWords();
  return practiceQueue(words, Infinity).length;
}

/** Qué se juega: una ronda común, o unas pocas palabras elegidas repetidas muchas veces. */
export type GameMode = { kind: "normal" } | { kind: "drill"; ids: string[] };

/**
 * Juego de flashcards con las palabras que estás practicando. Se abre desde el botón de abajo a la derecha.
 * La ronda se arma al empezar: responder no cambia las tarjetas que vienen.
 */
export function WordGame({ mode, onClose }: { mode: GameMode | null; onClose: () => void }) {
  const { data: words = [] } = useWords();
  const { save } = useWordMutations();
  const [round, setRound] = useState<{ id: number; words: Word[] } | null>(null);
  const cardsFor = (m: GameMode) => {
    const playable = practiceQueue(words, Infinity);
    return m.kind === "drill" ? drillCards(playable.filter((w) => m.ids.includes(w.id))) : practiceQueue(words);
  };

  // Al abrir, arma la primera ronda (se guarda en el estado para que no cambie mientras se juega).
  if (mode && round === null) {
    const cards = cardsFor(mode);
    if (cards.length) setRound({ id: 1, words: cards });
  }
  if (!mode || !round) return null;

  const close = () => {
    setRound(null);
    onClose();
  };
  const again = cardsFor(mode);
  return (
    <PracticeGame
      key={round.id}
      words={round.words}
      onAnswer={(word, answer) => save.mutate(answer === "known" ? { ...word, learned: true } : word)}
      onPlayAgain={again.length > 0 ? () => setRound({ id: round.id + 1, words: cardsFor(mode) }) : null}
      onClose={close}
    />
  );
}
