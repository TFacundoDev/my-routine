"use client";

import { t } from "@/shared/i18n";
import { useConfirm, useToast } from "@/shared/ui";
import { useWordMutations } from "../application/use-english";
import { wordStatus, WORD_STATUS_LABELS, type Word } from "../domain/english";
import { WordSheet } from "./WordSheet";

interface WordEditorProps {
  word: Word | null;
  onClose: () => void;
}

/** La ventana de editar una palabra, con lo que pasa al guardarla o borrarla. */
export function WordEditor({ word, onClose }: WordEditorProps) {
  const { save, remove, restore } = useWordMutations();
  const toast = useToast();
  const confirm = useConfirm();

  const deleteWord = async (w: Word) => {
    if (!(await confirm({ title: t("Delete “{word}”?", { word: w.word }), message: t("It will be removed from your words."), confirmLabel: t("Delete") }))) return;
    remove.mutate(w.id);
    onClose();
    toast.showUndo(t("“{word}” deleted", { word: w.word }), () => restore.mutate(w.id));
  };

  return (
    <WordSheet
      word={word}
      onClose={onClose}
      onSave={(next) => {
        save.mutate(next);
        onClose();
        const after = wordStatus(next);
        if (word && wordStatus(word) !== after) toast.show({ message: t("“{word}” moved to {status}", { word: next.word, status: WORD_STATUS_LABELS[after] }) });
      }}
      onDelete={deleteWord}
    />
  );
}
