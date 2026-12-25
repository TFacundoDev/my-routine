"use client";

import { useConfirm, useToast } from "@/shared/ui";
import { useWordMutations } from "../application/use-english";
import { wordStatus, WORD_STATUS_LABELS, type Word } from "../domain/english";
import { WordSheet } from "./WordSheet";

interface WordEditorProps {
  word: Word | null;
  onClose: () => void;
  /** Además de guardarla (por ejemplo, para elegirla en el juego). */
  onSaved?: (word: Word) => void;
}

/** La ventana de editar una palabra, con lo que pasa al guardarla o borrarla. */
export function WordEditor({ word, onClose, onSaved }: WordEditorProps) {
  const { save, remove, restore } = useWordMutations();
  const toast = useToast();
  const confirm = useConfirm();

  const deleteWord = async (w: Word) => {
    if (!(await confirm({ title: `Delete “${w.word}”?`, message: "It will be removed from your words.", confirmLabel: "Delete" }))) return;
    remove.mutate(w.id);
    onClose();
    toast.showUndo(`“${w.word}” deleted`, () => restore.mutate(w.id));
  };

  return (
    <WordSheet
      word={word}
      onClose={onClose}
      onSave={(next) => {
        save.mutate(next);
        onClose();
        const after = wordStatus(next);
        if (word && wordStatus(word) !== after) toast.show({ message: `“${next.word}” moved to ${WORD_STATUS_LABELS[after]}` });
        onSaved?.(next);
      }}
      onDelete={deleteWord}
    />
  );
}
