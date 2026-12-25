"use client";

import { useState } from "react";
import { cn } from "@/shared/lib/cn";
import { Button, Icon, Sheet, type IconName } from "@/shared/ui";
import { dictionaryUrl, type Word } from "../domain/english";

interface WordSheetProps {
  word: Word | null;
  onClose: () => void;
  onSave: (word: Word) => void;
  onDelete: (word: Word) => void;
}

/** Editar una palabra como si fuera su tarjeta del juego: adelante la palabra, atrás qué significa y tu oración. */
export function WordSheet({ word, onClose, onSave, onDelete }: WordSheetProps) {
  return (
    <Sheet open={word !== null} onClose={onClose} title="Edit card" focusField={false}>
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
  const valid = text.trim().length > 0;

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSave({ ...word, word: text.trim(), translation: translation.trim(), sentence: sentence.trim(), learned });
      }}
    >
      <div className="overflow-hidden rounded-3xl bg-bg">
        <label className="flex cursor-text items-center gap-2 bg-accent px-5 py-6 text-bg">
          <input
            aria-label="Word"
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoCapitalize="none"
            className="min-w-0 flex-1 bg-transparent font-display !text-[30px] leading-tight font-bold focus:outline-none"
          />
          <Icon name="edit" size={20} className="flex-none opacity-80" />
        </label>
        <div className="flex flex-col gap-4 p-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="word-meaning" className="text-[15px] font-bold">
                Meaning
              </label>
              <a href={dictionaryUrl(text || word.word)} target="_blank" rel="noopener noreferrer" className="flex min-h-9 items-center gap-1.5 text-sm font-semibold text-accent">
                <Icon name="search" size={16} />
                Dictionary
              </a>
            </div>
            <input
              id="word-meaning"
              value={translation}
              onChange={(e) => setTranslation(e.target.value)}
              placeholder="In Spanish"
              className={cn(fieldClass, "h-13 !text-lg font-semibold placeholder:font-normal")}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="word-sentence" className="text-[15px] font-bold">
              Your sentence
            </label>
            <textarea
              id="word-sentence"
              rows={2}
              value={sentence}
              onChange={(e) => setSentence(e.target.value)}
              placeholder="Use the word in English"
              className={cn(fieldClass, "resize-none py-3 !text-base")}
            />
          </div>
        </div>
      </div>

      <div role="group" aria-label="Status" className="grid grid-cols-2 gap-2">
        <StatusButton icon="cards" label="Practicing" active={!learned} activeClass="border-accent bg-accent-soft text-accent-ink" onClick={() => setLearned(false)} />
        <StatusButton icon="check" label="Learned" active={learned} activeClass="border-ok bg-ok-soft text-ok-ink" onClick={() => setLearned(true)} />
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          aria-label="Delete word"
          title="Delete word"
          onClick={() => onDelete(word)}
          className="flex size-13 flex-none cursor-pointer items-center justify-center rounded-xl bg-danger-soft text-danger-ink transition-transform active:scale-90"
        >
          <Icon name="trash" size={20} />
        </button>
        <Button type="submit" variant="primary" size="lg" className="flex-1" disabled={!valid}>
          Save
        </Button>
      </div>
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
