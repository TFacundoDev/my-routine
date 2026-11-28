"use client";

import { useState } from "react";
import type { Word } from "../domain/english";

interface PracticeCardProps {
  queue: Word[];
  onKnew: (word: Word) => void;
  onClose: () => void;
}

/** Tarjetas de repaso: la palabra sola, después la traducción y tu oración. */
export function PracticeCard({ queue, onKnew, onClose }: PracticeCardProps) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const word = queue[index];

  const next = () => {
    setRevealed(false);
    setIndex((i) => i + 1);
  };

  if (!word) {
    return (
      <div className="flex flex-col gap-3 rounded-2xl bg-[#1e3a8a] p-4 text-white">
        <p className="font-display text-xl font-bold">Repaso terminado</p>
        <p className="text-sm opacity-90">Repasaste {queue.length} palabras.</p>
        <button type="button" onClick={onClose} className="min-h-12 cursor-pointer rounded-xl bg-white font-semibold text-[#1e3a8a]">
          Cerrar
        </button>
      </div>
    );
  }

  return (
    <section aria-label="Práctica de palabras" className="flex flex-col gap-3 rounded-2xl bg-[#1e3a8a] p-4 text-white">
      <div className="flex items-center justify-between text-[13px] text-[#bfdbfe]">
        <span>
          Tarjeta {index + 1} de {queue.length}
        </span>
        <button type="button" onClick={onClose} className="min-h-8 cursor-pointer font-semibold">
          Cerrar
        </button>
      </div>
      <p className="font-display text-3xl font-bold">{word.word}</p>
      {revealed ? (
        <>
          <div className="flex flex-col gap-1">
            <p className="text-[17px] font-semibold">{word.translation}</p>
            <p className="text-sm italic text-[#dbeafe]">{word.sentence || "Todavía sin oración: armá una en voz alta."}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={next} className="min-h-12 cursor-pointer rounded-xl border border-[#93c5fd] font-semibold">
              No me salió
            </button>
            <button
              type="button"
              onClick={() => {
                onKnew(word);
                next();
              }}
              className="min-h-12 cursor-pointer rounded-xl bg-white font-semibold text-[#1e3a8a]"
            >
              La sabía
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="text-[13px] text-[#bfdbfe]">Pensá qué significa y decí una oración en voz alta.</p>
          <button type="button" onClick={() => setRevealed(true)} className="min-h-12 cursor-pointer rounded-xl bg-white text-[15px] font-semibold text-[#1e3a8a]">
            Ver respuesta
          </button>
        </>
      )}
    </section>
  );
}
