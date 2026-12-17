"use client";

import { useState } from "react";
import { Button } from "@/shared/ui";
import { useWordMutations, useWords } from "../application/use-english";
import { practiceQueue, type Word } from "../domain/english";
import { PracticeGame } from "./PracticeGame";

/** Acceso al juego de palabras, en Practicar. Juega con las palabras que estás practicando. */
export function WordGame() {
  const { data: words = [] } = useWords();
  const { save } = useWordMutations();
  // La ronda se arma al empezar: responder no debe cambiar las tarjetas que vienen.
  const [round, setRound] = useState<{ id: number; words: Word[] } | null>(null);
  const ready = practiceQueue(words, Infinity).length;

  const start = (id: number) => {
    const queue = practiceQueue(words);
    setRound(queue.length ? { id, words: queue } : null);
  };

  return (
    <>
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-accent-soft px-3.5 py-3 text-accent-ink">
        <span className="flex flex-col gap-0.5">
          <span className="text-[15px] font-semibold">Juego de palabras</span>
          <span className="text-[13px]">
            {ready === 0 ? "Completá la traducción y la oración de una palabra para jugar." : `${ready} ${ready === 1 ? "palabra para practicar" : "palabras para practicar"}`}
          </span>
        </span>
        <Button variant="accent" disabled={ready === 0} onClick={() => start(1)}>
          Jugar
        </Button>
      </div>
      {round && (
        <PracticeGame
          key={round.id}
          words={round.words}
          onAnswer={(word, answer) => save.mutate(answer === "known" ? { ...word, learned: true } : word)}
          onPlayAgain={ready > 0 ? () => start(round.id + 1) : null}
          onClose={() => setRound(null)}
        />
      )}
    </>
  );
}
