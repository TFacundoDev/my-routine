"use client";

import { useState } from "react";
import { t } from "@/shared/i18n";
import { whenSaved } from "@/shared/query/when-saved";
import { Button, TextField, useToast } from "@/shared/ui";
import { isDictionaryAvailable } from "../application/use-dictionary";
import { useWordMutations } from "../application/use-english";
import { isSentence } from "../domain/dictionary";
import type { Word } from "../domain/english";
import { MeaningPicker } from "./MeaningPicker";
import { SentenceField } from "./SentenceField";
import { SpeakButton } from "./SpeakButton";

/**
 * Anotar una palabra, con su significado si ya lo sabés. Se guarda en el momento, haya internet o no;
 * si no pusiste el significado, después se elige de los del diccionario. Lo usan el "+" de English y el de Hoy.
 */
export function AddWord({ onDone, onAdded }: { onDone: () => void; onAdded?: (word: Word) => void }) {
  const { add, remove } = useWordMutations();
  const toast = useToast();
  const [text, setText] = useState("");
  const [translation, setTranslation] = useState("");
  const [added, setAdded] = useState<Word | null>(null);
  const word = text.trim();
  if (added) return <CompleteWord word={added} onDone={onDone} />;
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!word || add.isPending) return;
        const complete = !translation.trim() && isDictionaryAvailable();
        whenSaved(add.mutateAsync({ word, translation }), (created) => {
          if (complete) setAdded(created);
          else toast.showUndo(t("“{word}” saved", { word: created.word }), () => remove.mutate(created.id));
          onAdded?.(created);
        });
        if (!complete) onDone();
      }}
    >
      <TextField label={t("English word or phrase")} placeholder={t("e.g. bottleneck")} autoCapitalize="none" autoFocus value={text} onChange={(e) => setText(e.target.value)} />
      <TextField label={t("Meaning (optional)")} placeholder={t("In Spanish")} value={translation} onChange={(e) => setTranslation(e.target.value)} />
      <Button type="submit" variant="primary" size="lg" disabled={!word}>
        {t("Add")}
      </Button>
    </form>
  );
}

/** Segundo paso, con la palabra ya guardada: elegir qué significa y, si querés, una oración. Cada cambio se guarda solo. */
function CompleteWord({ word: added, onDone }: { word: Word; onDone: () => void }) {
  const { save } = useWordMutations();
  const [word, setWord] = useState(added);
  const change = (next: Word) => {
    setWord(next);
    save.mutate(next);
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 rounded-3xl bg-accent py-4 pr-4 pl-5 text-bg">
        <p className="min-w-0 font-display text-[28px] leading-tight font-bold break-words">{word.word}</p>
        <SpeakButton text={word.word} className="bg-current/15" />
      </div>
      <div className="flex flex-col gap-1.5">
        <h3 className="text-[15px] font-bold">{t("What does it mean here?")}</h3>
        <MeaningPicker word={word.word} translation={word.translation} onChange={(translation) => change({ ...word, translation })} />
      </div>
      {word.translation && !isSentence(word.word) && (
        <SentenceField
          word={word.word}
          translation={word.translation}
          value={word.sentence}
          onChange={(sentence) => change({ ...word, sentence })}
          className="w-full resize-none rounded-xl border-2 border-line bg-surface px-3.5 py-3 text-base text-ink placeholder:text-muted focus:border-accent focus:outline-none"
        />
      )}
      <Button variant="primary" size="lg" onClick={onDone}>
        {word.translation ? t("Done") : t("Later")}
      </Button>
    </div>
  );
}
