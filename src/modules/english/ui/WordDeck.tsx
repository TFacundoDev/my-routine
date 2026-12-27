"use client";

import { plural, t } from "@/shared/i18n";
import { Button, Icon } from "@/shared/ui";
import { useWords } from "../application/use-english";
import { practiceQueue, wordStatus } from "../domain/english";
import { SpeakPair } from "./SpeakButton";

interface WordDeckProps {
  onPlay: () => void;
  onChoose: () => void;
  onAdd: () => void;
  onComplete: () => void;
}

/**
 * El mazo: muestra la próxima palabra a practicar y se juega desde ahí.
 * Si todavía no hay ninguna lista, propone el paso que falta (anotar o completar).
 */
export function WordDeck({ onPlay, onChoose, onAdd, onComplete }: WordDeckProps) {
  const { data: words } = useWords();
  if (!words) return null;
  const ready = practiceQueue(words, Infinity);
  const pending = words.filter((w) => wordStatus(w) === "pending").length;
  const next = ready[0];

  if (!next) {
    return (
      <section aria-label={t("Word deck")} className="flex min-h-48 flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed border-line p-6 text-center">
        <Icon name="cards" size={32} className="text-muted" />
        <p className="font-display text-xl font-bold">{pending > 0 ? plural(pending, "{count} incomplete word", "{count} incomplete words") : t("Your deck is empty")}</p>
        <Button variant="primary" size="lg" onClick={pending > 0 ? onComplete : onAdd}>
          {pending > 0 ? t("Complete with Claude") : t("Add a word")}
        </Button>
        {pending > 0 && <Button onClick={onChoose}>{t("Choose words")}</Button>}
      </section>
    );
  }

  return (
    <section aria-label={t("Word deck")} className="relative mx-2 mt-1 mb-4">
      {/* Las cartas de atrás: se ven solo si hay más de una para jugar. */}
      {ready.length > 2 && (
        <div aria-hidden="true" className="absolute inset-0 rotate-[3.5deg] animate-[fan-out_500ms_cubic-bezier(0.3,1.6,0.5,1)] rounded-3xl bg-accent opacity-25" />
      )}
      {ready.length > 1 && <div aria-hidden="true" className="absolute inset-0 -rotate-2 animate-[fan-out_500ms_cubic-bezier(0.3,1.6,0.5,1)] rounded-3xl bg-accent opacity-45" />}
      <div className="relative flex min-h-56 flex-col justify-between gap-5 rounded-3xl bg-accent p-5 text-bg">
        <span className="self-end text-sm font-semibold">{plural(ready.length, "{count} word", "{count} words")}</span>
        <div key={next.id} className="flex animate-[bounce-in_360ms_ease-out] flex-col items-center gap-3">
          <p className="max-w-full text-center font-display text-[38px] leading-tight font-bold break-words">{next.word}</p>
          <SpeakPair text={next.word} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onPlay} className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-bg text-[15px] font-bold text-ink">
            <Icon name="play" size={16} fill="currentColor" />
            {t("Play")}
          </button>
          <button type="button" onClick={onChoose} className="min-h-12 cursor-pointer rounded-xl border-2 border-current text-[15px] font-bold">
            {t("Choose words")}
          </button>
        </div>
      </div>
    </section>
  );
}
