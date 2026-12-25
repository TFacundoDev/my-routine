"use client";

import { useState } from "react";
import { Button, TextField, useToast } from "@/shared/ui";
import { useWordMutations } from "../application/use-english";
import type { Word } from "../domain/english";

/** Anotar una palabra, con su significado si ya lo sabés. Lo usan el "+" de Idiomas y el de Hoy. */
export function AddWord({ onDone, onAdded }: { onDone: () => void; onAdded?: (word: Word) => void }) {
  const { add, remove } = useWordMutations();
  const toast = useToast();
  const [text, setText] = useState("");
  const [translation, setTranslation] = useState("");
  const word = text.trim();
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!word) return;
        // mutateAsync: el aviso sale aunque la ventana ya se haya cerrado.
        void add.mutateAsync({ word, translation }).then((created) => {
          toast.showUndo(`“${created.word}” saved`, () => remove.mutate(created.id));
          onAdded?.(created);
        });
        onDone();
      }}
    >
      <TextField label="English word or phrase" placeholder="e.g. bottleneck" autoCapitalize="none" autoFocus value={text} onChange={(e) => setText(e.target.value)} />
      <TextField label="Meaning (optional)" placeholder="In Spanish" value={translation} onChange={(e) => setTranslation(e.target.value)} />
      <Button type="submit" variant="primary" size="lg" disabled={!word}>
        Add
      </Button>
    </form>
  );
}
