"use client";

import { Button, Disclosure, TextAreaField, TextField } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";
import { dictionaryUrl, missingLabel, wordStatus, type Word, type WordStatus } from "../domain/english";

const BADGES: Record<WordStatus, { label: string; className: string }> = {
  pending: { label: "Falta completar", className: "bg-warn-soft text-warn-ink" },
  review: { label: "Para repasar", className: "bg-accent-soft text-accent-ink" },
  learned: { label: "Aprendida", className: "bg-ok-soft text-ok-ink" },
};

interface WordItemProps {
  word: Word;
  open: boolean;
  onToggle: () => void;
  onSave: (word: Word) => void;
  onDiscard: () => void;
}

export function WordItem({ word, open, onToggle, onSave, onDiscard }: WordItemProps) {
  const status = wordStatus(word);
  const missing = missingLabel(word);
  const badge = BADGES[status];

  return (
    <Disclosure
      open={open}
      onToggle={onToggle}
      header={
        <span className="flex items-center justify-between gap-2.5">
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="text-base font-semibold">{word.word}</span>
            <span className={cn("truncate text-[13px]", missing ? "font-medium text-gym-ink" : "text-muted")}>
              {missing ?? word.translation}
            </span>
          </span>
          <span className={cn("whitespace-nowrap rounded-lg px-2 py-1 text-xs font-semibold", badge.className)}>{badge.label}</span>
        </span>
      }
    >
      <div className="flex flex-col gap-2">
        <TextField
          label="Traducción"
          placeholder="¿Qué significa?"
          defaultValue={word.translation}
          onBlur={(e) => e.target.value !== word.translation && onSave({ ...word, translation: e.target.value.trim() })}
        />
        <TextAreaField
          label="Tu oración en inglés"
          rows={2}
          placeholder="Armá una oración tuya con la palabra"
          defaultValue={word.sentence}
          onBlur={(e) => e.target.value !== word.sentence && onSave({ ...word, sentence: e.target.value.trim() })}
        />
        <div className="flex items-center justify-between gap-2">
          <a href={dictionaryUrl(word.word)} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center text-sm font-semibold text-accent">
            Buscar en el diccionario
          </a>
          <Button onClick={() => onSave({ ...word, learned: !word.learned })}>{word.learned ? "Volver a repasar" : "Ya la sé"}</Button>
        </div>
        <Button variant="link" className="self-start text-muted" onClick={onDiscard}>
          Descartar palabra
        </Button>
      </div>
    </Disclosure>
  );
}
