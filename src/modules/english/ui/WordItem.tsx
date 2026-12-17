"use client";

import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";
import { missingLabel, type Word } from "../domain/english";

interface WordItemProps {
  word: Word;
  onOpen: () => void;
}

/** Fila de una palabra: la palabra y su traducción. Si le falta algo, se avisa en chiquito. Tocarla abre la edición. */
export function WordItem({ word, onOpen }: WordItemProps) {
  const missing = missingLabel(word);
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={onOpen}
      className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 rounded-2xl bg-surface px-3.5 py-2.5 text-left hover:bg-surface-muted"
    >
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-base font-semibold">{word.word}</span>
        {word.translation.trim() && <span className="truncate text-sm">{word.translation}</span>}
        {missing && <span className={cn("text-[13px] text-muted")}>{missing}</span>}
      </span>
      <Icon name="edit" size={18} className="flex-none text-muted" />
    </button>
  );
}
