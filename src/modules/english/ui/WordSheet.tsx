"use client";

import { useState } from "react";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { HeroInput, Icon, Sheet, SheetActions, type IconName } from "@/shared/ui";
import { isDictionaryAvailable } from "../application/use-dictionary";
import { isSentence } from "../domain/dictionary";
import { dictionaryUrl, type Word } from "../domain/english";
import { MeaningPicker } from "./MeaningPicker";
import { SentenceField } from "./SentenceField";
import { SpeakPair } from "./SpeakButton";

interface WordSheetProps {
  word: Word | null;
  onClose: () => void;
  onSave: (word: Word) => void;
  onDelete: (word: Word) => void;
}

/** Editar una palabra como si fuera su tarjeta del juego: adelante la palabra, atrás qué significa y tu oración. */
export function WordSheet({ word, onClose, onSave, onDelete }: WordSheetProps) {
  return (
    <Sheet open={word !== null} onClose={onClose} title={t("Edit card")} focusField={false}>
      {/* key: al abrir otra palabra, el formulario arranca con sus datos. */}
      {word && <WordForm key={word.id} word={word} onSave={onSave} onDelete={onDelete} />}
    </Sheet>
  );
}

const fieldClass = "w-full rounded-xl border-2 border-line bg-surface px-3.5 text-ink placeholder:text-muted focus:border-accent focus:outline-none";

function WordForm({ word, onSave, onDelete }: { word: Word; onSave: (word: Word) => void; onDelete: (word: Word) => void }) {
  const [text, setText] = useState(word.word);
  const [translation, setTranslation] = useState(word.translation);
  const [sentence, setSentence] = useState(word.sentence);
  const [learned, setLearned] = useState(word.learned);
  // Sin significado, se buscan solos; si ya tiene, a pedido.
  const [looking, setLooking] = useState(!word.translation.trim());
  const valid = text.trim().length > 0;
  // Una oración entera ya es su propio ejemplo (salvo que ya le hayas escrito una).
  const wholeSentence = isSentence(text) && !sentence.trim();

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSave({ ...word, word: text.trim(), translation: translation.trim(), sentence: sentence.trim(), learned });
      }}
    >
      <div className="overflow-hidden rounded-3xl bg-bg">
        <HeroInput label={t("Word")} value={text} onChange={setText} tone="accent" className="rounded-none px-5 pt-6 pb-4" />
        {valid && (
          <div className="flex bg-accent px-5 pb-5 text-bg">
            <SpeakPair text={text} />
          </div>
        )}
        <div className="flex flex-col gap-4 p-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="word-meaning" className="text-[15px] font-bold">
                {t("Meaning")}
              </label>
              <a href={dictionaryUrl(text || word.word)} target="_blank" rel="noopener noreferrer" className="flex min-h-9 items-center gap-1.5 text-sm font-semibold text-accent">
                <Icon name="search" size={16} />
                {t("Dictionary")}
              </a>
            </div>
            <textarea
              id="word-meaning"
              rows={1}
              value={translation}
              onChange={(e) => setTranslation(e.target.value)}
              placeholder={t("In Spanish")}
              className={cn(fieldClass, "field-sizing-content min-h-13 resize-none py-2.5 !text-lg font-semibold placeholder:font-normal")}
            />
            {valid &&
              isDictionaryAvailable() &&
              (looking ? (
                <MeaningPicker word={word.word} translation={translation} onChange={setTranslation} />
              ) : (
                <button type="button" onClick={() => setLooking(true)} className="flex min-h-11 cursor-pointer items-center gap-2 self-start text-sm font-semibold text-accent">
                  <Icon name="cards" size={18} />
                  {t("See other meanings")}
                </button>
              ))}
          </div>
          {!wholeSentence && (
            <SentenceField word={text.trim()} translation={translation} value={sentence} onChange={setSentence} className={cn(fieldClass, "resize-none py-3 !text-base")} />
          )}
        </div>
      </div>

      <div role="group" aria-label={t("Status")} className="grid grid-cols-2 gap-2">
        <StatusButton icon="cards" label={t("Practicing")} active={!learned} activeClass="border-accent bg-accent-soft text-accent-ink" onClick={() => setLearned(false)} />
        <StatusButton icon="check" label={t("Learned|word")} active={learned} activeClass="border-ok bg-ok-soft text-ok-ink" onClick={() => setLearned(true)} />
      </div>

      <SheetActions disabled={!valid} onDelete={() => onDelete(word)} deleteLabel={t("Delete word")} />
    </form>
  );
}

function StatusButton({ icon, label, active, activeClass, onClick }: { icon: IconName; label: string; active: boolean; activeClass: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 text-[15px] font-semibold transition-[background-color,transform] active:scale-95",
        active ? activeClass : "border-line text-muted",
      )}
    >
      <Icon name={icon} size={18} />
      {label}
    </button>
  );
}
