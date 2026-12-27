"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useKeyboardInset } from "@/shared/hooks/use-keyboard-inset";
import { plural, t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Button, Icon, ProgressBar, useModalLayer } from "@/shared/ui";
import { answerCard, describeCard, dictionaryUrl, roundSummary, startRound, type PracticeAnswer, type Word } from "../domain/english";
import { SpeakButton, SpeakPair } from "./SpeakButton";

interface PracticeGameProps {
  /** Palabras de la ronda (las que estás practicando). */
  words: Word[];
  /** Se guarda cada respuesta: "Ya la sé" la pasa a aprendidas. */
  onAnswer: (word: Word, answer: PracticeAnswer) => void;
  /** Otra ronda con las palabras que quedan para practicar (null si no queda ninguna). */
  onPlayAgain: (() => void) | null;
  onClose: () => void;
}

const ANSWERS: Array<{ value: PracticeAnswer; label: string; hint: string; className: string }> = [
  { value: "missed", label: t("Missed it"), hint: t("Comes back later"), className: "border-line bg-surface text-ink" },
  { value: "keep", label: t("Practice more"), hint: t("Stays in practice"), className: "border-line bg-surface text-ink" },
  { value: "known", label: t("I know it!"), hint: t("Moves to learned"), className: "border-ok bg-ok text-white" },
];

/**
 * Juego de tarjetas a pantalla completa: aparece la palabra, pensás qué significa,
 * das vuelta la tarjeta y elegís cómo te fue.
 */
export function PracticeGame({ words, onAnswer, onPlayAgain, onClose }: PracticeGameProps) {
  const [round, setRound] = useState(() => startRound(words));
  const [revealed, setRevealed] = useState(false);
  // Significado escrito durante el juego, para una palabra que no lo tenía.
  const [meaning, setMeaning] = useState("");
  const card = round.cards[round.index];
  const keyboard = useKeyboardInset();

  const panelRef = useRef<HTMLDivElement>(null);
  useModalLayer(panelRef, { open: true, onClose });

  const answer = (value: PracticeAnswer) => {
    if (!card) return;
    const translation = card.translation.trim() || meaning.trim();
    onAnswer({ ...card, translation }, value);
    setRound((r) => answerCard(describeCard(r, translation), value));
    setRevealed(false);
    setMeaning("");
  };

  return createPortal(
    <div ref={panelRef} role="dialog" aria-modal="true" aria-label={t("Word game")} className="fixed inset-0 z-50 flex flex-col bg-bg" style={{ paddingBottom: keyboard }}>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-5 pt-[max(env(safe-area-inset-top),16px)] pb-[max(env(safe-area-inset-bottom),20px)]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label={t("Leave the game")}
            onClick={onClose}
            className="-ml-2 flex size-11 cursor-pointer items-center justify-center rounded-xl text-muted hover:bg-surface-muted"
          >
            <Icon name="close" />
          </button>
          <ProgressBar value={Math.min(round.index, round.cards.length)} max={round.cards.length} tone="accent" label={t("Round progress")} className="h-2 flex-1" />
          <span className="w-12 text-right text-[13px] font-semibold text-muted">{card ? `${round.index + 1}/${round.cards.length}` : ""}</span>
        </div>

        {card ? (
          <>
            {revealed && !card.translation.trim() ? (
              <div className="flex flex-1 animate-[flip-in_260ms_ease-out] flex-col items-center justify-center gap-5 rounded-3xl bg-surface p-6 text-center">
                <GameWord word={card.word} />
                <input
                  aria-label={t("Meaning")}
                  placeholder={t("Write the meaning")}
                  value={meaning}
                  onChange={(e) => setMeaning(e.target.value)}
                  className="h-13 w-full rounded-xl border-2 border-line bg-bg px-3 text-center !text-lg font-semibold placeholder:font-normal placeholder:text-muted focus:border-accent focus:outline-none"
                />
                <a href={dictionaryUrl(card.word)} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent">
                  <Icon name="search" size={16} />
                  {t("Dictionary")}
                </a>
              </div>
            ) : (
              // key: cada tarjeta entra desde la derecha, y al ver la respuesta se da vuelta.
              <div
                key={`${round.index}-${String(revealed)}`}
                className={cn(
                  "relative flex flex-1 flex-col items-center justify-center gap-4 rounded-3xl p-6 text-center",
                  revealed ? "animate-[flip-in_260ms_ease-out] bg-surface" : "animate-[step-forward_220ms_ease-out] bg-accent text-bg",
                )}
              >
                {/* Toda la tarjeta se toca para ver la respuesta, menos los botones de escuchar, que quedan encima. */}
                {!revealed && (
                  <button
                    type="button"
                    onClick={() => setRevealed(true)}
                    aria-label={t("{word}. Tap to see the answer", { word: card.word })}
                    className="absolute inset-0 cursor-pointer rounded-3xl"
                  />
                )}
                <GameWord word={card.word} />
                {revealed ? (
                  <div className="flex flex-col items-center gap-3">
                    <p className="text-xl font-semibold text-accent">{card.translation}</p>
                    {card.sentence.trim() && (
                      <div className="flex flex-col items-center gap-1">
                        <p className="text-[15px] text-muted italic">“{card.sentence}”</p>
                        <SpeakButton text={card.sentence} ai className="text-accent" />
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="pointer-events-none text-sm opacity-80">{t("What does it mean? Say a sentence aloud, then tap to see the answer.")}</p>
                )}
              </div>
            )}

            {revealed ? (
              <div className="grid grid-cols-3 gap-2">
                {ANSWERS.map((a) => (
                  <button
                    key={a.value}
                    type="button"
                    onClick={() => answer(a.value)}
                    className={cn("flex min-h-18 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl border-2 px-1.5 text-center", a.className)}
                  >
                    <span className="text-[15px] leading-tight font-bold">{a.label}</span>
                    <span className="text-[11px] opacity-80">{a.hint}</span>
                  </button>
                ))}
              </div>
            ) : (
              <Button variant="primary" size="lg" onClick={() => setRevealed(true)}>
                {t("Show answer")}
              </Button>
            )}
          </>
        ) : (
          <RoundEnd round={round} onPlayAgain={onPlayAgain} onClose={onClose} />
        )}
      </div>
    </div>,
    document.body,
  );
}

/** La palabra en grande, para leerla y escucharla. */
function GameWord({ word }: { word: string }) {
  return (
    <div className="pointer-events-none relative flex max-w-full flex-col items-center gap-3 [&_button]:pointer-events-auto">
      <p className={cn("max-w-full font-display leading-tight font-bold break-words", word.length > 40 ? "text-[26px]" : "text-[40px]")}>{word}</p>
      <SpeakPair text={word} ai />
    </div>
  );
}

function RoundEnd({ round, onPlayAgain, onClose }: { round: ReturnType<typeof startRound>; onPlayAgain: (() => void) | null; onClose: () => void }) {
  const summary = roundSummary(round);
  const rows: Array<[string, number, string]> = [
    [t("You knew them"), summary.known, "text-ok-ink"],
    [t("To practice more"), summary.keep, "text-ink"],
    [t("Missed"), summary.missed, "text-ink"],
  ];
  return (
    <div className="flex flex-1 flex-col justify-center gap-5">
      <div className="flex flex-col gap-1 text-center">
        <p className="font-display text-3xl font-bold">{t("Round complete!")}</p>
        <p className="text-sm text-muted">{plural(Object.keys(round.results).length, "You reviewed {count} word.", "You reviewed {count} words.")}</p>
      </div>
      <ul className="flex flex-col gap-2 rounded-2xl bg-surface p-4">
        {rows.map(([label, count, color]) => (
          <li key={label} className="flex items-baseline justify-between">
            <span className="text-[15px]">{label}</span>
            <span className={cn("font-display text-2xl font-bold", color)}>{count}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-2">
        {onPlayAgain ? (
          <Button variant="primary" size="lg" onClick={onPlayAgain}>
            {t("Play another round")}
          </Button>
        ) : (
          <p className="text-center text-sm text-muted">{t("No more words to practice. Nice work!")}</p>
        )}
        <Button variant={onPlayAgain ? "secondary" : "primary"} size="lg" onClick={onClose}>
          {t("Finish")}
        </Button>
      </div>
    </div>
  );
}
