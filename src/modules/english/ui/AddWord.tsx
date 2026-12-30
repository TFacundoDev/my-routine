"use client";

import { useRef, useState } from "react";
import { t } from "@/shared/i18n";
import { whenSaved } from "@/shared/query/when-saved";
import { Button, Icon, TextField } from "@/shared/ui";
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
  const field = useRef<HTMLInputElement>(null);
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
      <label className="flex flex-col gap-1 text-[13px] font-medium text-muted">
        {t("English word or phrase")}
        <input
          ref={field}
          placeholder={t("e.g. bottleneck")}
          autoCapitalize="none"
          autoFocus
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            // Los significados a la vista son de la palabra de antes.
            setLookingUp(null);
          }}
          className="h-12 w-full rounded-xl border border-line bg-surface px-3 text-base text-ink placeholder:text-muted"
        />
      </label>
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
      <Button type="submit" variant="primary" size="lg" disabled={!word}>
        {t("Add")}
      </Button>
      {last && (
        <p role="status" className="flex min-h-10 items-center gap-2 text-sm text-muted">
          <Icon name="check" size={16} strokeWidth={3} className="flex-none text-ok" />
          <span className="min-w-0 flex-1 truncate">{t("“{word}” saved", { word: last.word })}</span>
          <button
            type="button"
            onClick={() => {
              remove.mutate(last.id);
              setLast(null);
            }}
            className="min-h-10 flex-none cursor-pointer px-1 font-semibold text-accent"
          >
            {t("Undo")}
          </button>
        </p>
      )}
    </form>
  );
}
