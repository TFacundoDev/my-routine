"use client";

import { useRef, useState } from "react";
import { t } from "@/shared/i18n";
import { whenSaved } from "@/shared/query/when-saved";
import { Button, Icon, TextField } from "@/shared/ui";
import { isDictionaryAvailable } from "../application/use-dictionary";
import { useWordMutations } from "../application/use-english";
import { isSentence } from "../domain/dictionary";
import type { Word } from "../domain/english";
import { MeaningPicker } from "./MeaningPicker";
import { SentenceField } from "./SentenceField";
import { SpeakButton } from "./SpeakButton";

/**
 * Anotar palabras, una atrás de la otra: el campo queda siempre arriba, listo para la próxima. Cada una se guarda en el
 * momento, haya internet o no, y abajo se elige qué significa (ahora o después). Lo usan el "+" de English y el de Hoy.
 */
export function AddWord({ onDone, onAdded }: { onDone: () => void; onAdded?: (word: Word) => void }) {
  const { add, save } = useWordMutations();
  const field = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  // Las de esta vez, la última primero. Una sola está abierta para completarla.
  const [words, setWords] = useState<Word[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const word = text.trim();

  const change = (next: Word) => {
    setWords((list) => list.map((w) => (w.id === next.id ? next : w)));
    save.mutate(next);
  };

  return (
    <div className="flex flex-col gap-4">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          // Antes de guardar: así el teclado del celular no se cierra.
          field.current?.focus();
          if (!word) return;
          setText("");
          whenSaved(add.mutateAsync({ word, translation: "" }), (created) => {
            setWords((list) => [created, ...list]);
            setOpen(created.id);
            onAdded?.(created);
          });
        }}
      >
        <input
          ref={field}
          aria-label={t("English word or phrase")}
          placeholder={words.length > 0 ? t("Another word") : t("e.g. bottleneck")}
          autoCapitalize="none"
          autoFocus
          enterKeyHint="done"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="h-13 min-w-0 flex-1 rounded-2xl bg-bg px-4 text-lg font-semibold text-ink placeholder:font-normal placeholder:text-muted"
        />
        <Button type="submit" variant="primary" size="lg" className="h-13 flex-none" disabled={!word}>
          {t("Add")}
        </Button>
      </form>

      {words.length > 0 && (
        <>
          <ul aria-label={t("Words you just added")} className="flex flex-col gap-2">
            {words.map((added) => (
              <li key={added.id}>{added.id === open ? <CompleteWord word={added} onChange={change} /> : <AddedWord word={added} onOpen={() => setOpen(added.id)} />}</li>
            ))}
          </ul>
          <Button size="lg" onClick={onDone}>
            {t("Done")}
          </Button>
        </>
      )}
    </div>
  );
}

/** Una ya anotada, en un renglón. Tocarla la vuelve a abrir. */
function AddedWord({ word, onOpen }: { word: Word; onOpen: () => void }) {
  return (
    <button type="button" aria-expanded={false} onClick={onOpen} className="flex min-h-13 w-full cursor-pointer items-center gap-3 rounded-2xl bg-bg px-4 py-2 text-left">
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-base font-semibold">{word.word}</span>
        <span className="truncate text-sm text-muted">{word.translation || t("Choose the meaning")}</span>
      </span>
      <Icon name="chevronDown" size={18} className="flex-none text-muted" />
    </button>
  );
}

/** Una palabra ya guardada: elegir o escribir qué significa y, si querés, una oración. Cada cambio se guarda solo. */
function CompleteWord({ word, onChange }: { word: Word; onChange: (word: Word) => void }) {
  return (
    <section aria-label={word.word} className="flex flex-col gap-3 rounded-3xl bg-bg p-3">
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-accent py-3 pr-3 pl-4 text-bg">
        <p className="min-w-0 font-display text-2xl leading-tight font-bold break-words">{word.word}</p>
        <SpeakButton text={word.word} className="bg-current/15" />
      </div>
      {isDictionaryAvailable() && (
        <div className="flex flex-col gap-1.5">
          <h3 className="text-[15px] font-bold">{t("What does it mean here?")}</h3>
          <MeaningPicker word={word.word} translation={word.translation} onChange={(translation) => onChange({ ...word, translation })} />
        </div>
      )}
      <TextField
        label={isDictionaryAvailable() ? t("Or write it yourself") : t("Meaning")}
        placeholder={t("In Spanish")}
        value={word.translation}
        onChange={(e) => onChange({ ...word, translation: e.target.value })}
      />
      {word.translation && !isSentence(word.word) && (
        <SentenceField
          word={word.word}
          translation={word.translation}
          value={word.sentence}
          onChange={(sentence) => onChange({ ...word, sentence })}
          className="w-full resize-none rounded-xl border-2 border-line bg-surface px-3.5 py-3 text-base text-ink placeholder:text-muted focus:border-accent focus:outline-none"
        />
      )}
    </section>
  );
}
