"use client";

import { useState } from "react";
import { plural, t } from "@/shared/i18n";
import { matches, plain } from "@/shared/lib/text";
import { Button, ChipGroup, Icon } from "@/shared/ui";
import { useWordMutations, useWords } from "../application/use-english";
import { playableWords, SUGGESTED_WORDS } from "../domain/english";
import { WordPicker } from "./WordPicker";

const REPEATS = [1, 2, 4];

interface ChooseWordsProps {
  onStart: (ids: string[], repeats: number) => void;
  onComplete: () => void;
}

/**
 * Elegir con qué palabras jugar: todas las que no aprendiste, sin tope. Las que no tienen significado
 * también se juegan (se escribe en la tarjeta). Buscar una que no está permite agregarla ahí mismo.
 */
export function ChooseWords({ onStart, onComplete }: ChooseWordsProps) {
  const { data: words = [] } = useWords();
  const { add } = useWordMutations();
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [repeats, setRepeats] = useState(1);
  const [query, setQuery] = useState("");
  const playable = playableWords(words);
  // Una elegida se pudo borrar o aprender en otro dispositivo: solo cuentan las que se pueden jugar.
  const chosen = playable.filter((w) => selected.has(w.id));
  const shown = playable.filter((w) => matches(w.word, query) || matches(w.translation, query));
  const withoutMeaning = playable.filter((w) => !w.translation.trim()).length;
  const text = query.trim();
  const isNew = text !== "" && !words.some((w) => plain(w.word) === plain(text));

  const addWord = () => {
    if (!isNew) return;
    add.mutate({ word: text }, { onSuccess: (created) => setSelected((ids) => new Set(ids).add(created.id)) });
    setQuery("");
  };
  const pick = (ids: string[]) => setSelected((current) => new Set([...current, ...ids]));

  return (
    <div className="flex flex-col gap-3">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          addWord();
        }}
        className="relative"
      >
        <Icon name="search" size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
        <input
          aria-label={t("Search or add a word")}
          placeholder={t("Search or add a word")}
          autoCapitalize="none"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-12 w-full rounded-xl bg-bg pr-3 pl-10 text-[15px] placeholder:text-muted"
        />
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <Quick
          label={text ? t("Select these {count}", { count: shown.length }) : t("Select all {count}", { count: shown.length })}
          disabled={shown.length === 0}
          onClick={() => pick(shown.map((w) => w.id))}
        />
        {!text && playable.length > SUGGESTED_WORDS && (
          <Quick label={t("Pick {count} for me", { count: SUGGESTED_WORDS })} onClick={() => setSelected(new Set(playable.slice(0, SUGGESTED_WORDS).map((w) => w.id)))} />
        )}
        {chosen.length > 0 && <Quick label={t("Clear")} onClick={() => setSelected(new Set())} />}
      </div>

      {isNew && (
        <button
          type="button"
          onClick={addWord}
          className="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-accent px-3 text-left font-semibold text-accent"
        >
          <Icon name="plus" size={20} strokeWidth={2.5} />
          <span className="min-w-0 truncate">{t("Add “{text}”", { text })}</span>
        </button>
      )}

      <WordPicker words={shown} selected={selected} onChange={setSelected} />

      {!text && withoutMeaning > 0 && (
        <button type="button" onClick={onComplete} className="flex min-h-11 cursor-pointer items-center gap-2 self-start text-left text-sm font-semibold text-accent">
          <Icon name="edit" size={16} className="flex-none" />
          {plural(withoutMeaning, "Get {count} missing meaning with Claude", "Get {count} missing meanings with Claude")}
        </button>
      )}

      {/* Siempre a la vista, aunque la lista sea larga. */}
      <div className="sticky -bottom-8 -mx-5 -mb-8 flex flex-col gap-3 border-t border-line-soft bg-surface px-5 pt-3 pb-6 sm:-bottom-6 sm:-mb-6 sm:rounded-b-3xl">
        <div className="flex items-center gap-3">
          <span className="flex-none text-sm font-semibold">{t("Show each word")}</span>
          <ChipGroup
            label={t("Show each word")}
            compact
            className="flex-1"
            value={repeats}
            onChange={setRepeats}
            options={REPEATS.map((n) => ({ value: n, label: n === 1 ? t("Once") : t("{count} times", { count: n }) }))}
          />
        </div>
        <Button
          variant="primary"
          size="lg"
          disabled={chosen.length === 0}
          onClick={() =>
            onStart(
              chosen.map((w) => w.id),
              repeats,
            )
          }
        >
          {chosen.length === 0 ? t("Choose at least one word") : plural(chosen.length, "Play with {count} word", "Play with {count} words")}
        </Button>
      </div>
    </div>
  );
}

function Quick({ label, disabled, onClick }: { label: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="min-h-10 cursor-pointer rounded-full bg-accent-soft px-3.5 text-sm font-semibold text-accent-ink transition-transform active:scale-95 disabled:opacity-50"
    >
      {label}
    </button>
  );
}
