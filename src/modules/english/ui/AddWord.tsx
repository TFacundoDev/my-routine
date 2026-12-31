"use client";

import { useRef, useState } from "react";
import { t } from "@/shared/i18n";
import { whenSaved } from "@/shared/query/when-saved";
import { HeroInput, Icon, JustAdded, SheetActions, TextField } from "@/shared/ui";
import { isDictionaryAvailable } from "../application/use-dictionary";
import { useWordMutations } from "../application/use-english";
import type { Word } from "../domain/english";
import { MeaningPicker } from "./MeaningPicker";

/**
 * Anotar palabras, una atrás de la otra: al agregar una, la ventana queda abierta y lista para la próxima. Se guardan en
 * el momento, haya internet o no. El significado es opcional: se escribe o se busca, y si no, se completa después.
 * Lo usan el "+" de English y el de Hoy.
 */
export function AddWord({ onAdded }: { onAdded?: (word: Word) => void }) {
  const { add, remove } = useWordMutations();
  const field = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState("");
  const [translation, setTranslation] = useState("");
  /** La palabra de la que se están viendo los significados. */
  const [lookingUp, setLookingUp] = useState<string | null>(null);
  const [last, setLast] = useState<Word | null>(null);
  const word = text.trim();

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        // Antes de guardar: así el teclado del celular no se cierra entre una y otra.
        field.current?.focus();
        if (!word) return;
        setText("");
        setTranslation("");
        setLookingUp(null);
        whenSaved(add.mutateAsync({ word, translation }), (created) => {
          setLast(created);
          onAdded?.(created);
        });
      }}
    >
      <HeroInput
        ref={field}
        tone="accent"
        label={t("English word or phrase")}
        placeholder={t("e.g. bottleneck")}
        autoCapitalize="none"
        autoFocus
        value={text}
        onChange={(value) => {
          setText(value);
          // Los significados a la vista son de la palabra de antes.
          setLookingUp(null);
        }}
      />
      <div className="flex flex-col gap-1">
        <TextField label={t("Meaning (optional)")} placeholder={t("In Spanish")} value={translation} onChange={(e) => setTranslation(e.target.value)} />
        {isDictionaryAvailable() && word && lookingUp !== word && (
          <button type="button" onClick={() => setLookingUp(word)} className="flex min-h-10 cursor-pointer items-center gap-1.5 self-start text-sm font-semibold text-accent">
            <Icon name="search" size={16} />
            {t("Look up the meaning")}
          </button>
        )}
      </div>
      {lookingUp === word && word && <MeaningPicker word={word} translation={translation} onChange={setTranslation} />}
      <SheetActions saveLabel={t("Add")} disabled={!word} />
      {last && (
        <JustAdded
          onUndo={() => {
            remove.mutate(last.id);
            setLast(null);
          }}
        >
          {t("“{word}” saved", { word: last.word })}
        </JustAdded>
      )}
    </form>
  );
}
