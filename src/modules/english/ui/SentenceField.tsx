"use client";

import { useId, useState } from "react";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";
import { isDailyLimit, isDictionaryAvailable, useSentences } from "../application/use-dictionary";
import { mainMeaning } from "../domain/dictionary";
import { SpeakButton } from "./SpeakButton";

interface SentenceFieldProps {
  word: string;
  translation: string;
  value: string;
  onChange: (sentence: string) => void;
  className?: string;
}

/** Tu oración con la palabra. Si no se te ocurre, se puede pedir una sugerencia: nunca aparece sola. */
export function SentenceField({ word, translation, value, onChange, className }: SentenceFieldProps) {
  const id = useId();
  const sentences = useSentences();
  const [index, setIndex] = useState(0);
  const [hidden, setHidden] = useState(false);
  const meaning = mainMeaning(translation);
  // Las sugerencias son de una palabra y un significado: si cambian, las de antes ya no van.
  const fresh = sentences.variables?.word === word && sentences.variables.meaning === meaning;
  const list = fresh && !hidden ? (sentences.data ?? []) : [];
  const suggestion = list[index % Math.max(list.length, 1)];

  const suggest = () => {
    setIndex(0);
    setHidden(false);
    sentences.mutate({ word, meaning });
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex min-h-11 items-center justify-between gap-2">
        <label htmlFor={id} className="text-[15px] font-bold">
          {t("Your sentence")}
        </label>
        <SpeakButton text={value} className="-mr-1.5 text-accent" />
      </div>
      <textarea id={id} rows={2} value={value} onChange={(e) => onChange(e.target.value)} placeholder={t("Use the word in English")} className={className} />
      {suggestion ? (
        <div className="flex animate-[fade-in_160ms_ease-out] flex-col gap-1 rounded-2xl bg-accent-soft px-3.5 pt-3 pb-1 text-accent-ink">
          <div className="flex items-start gap-2">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="text-base leading-snug font-semibold">{suggestion.text}</p>
              <p className="text-sm leading-snug">{suggestion.translation}</p>
            </div>
            <SpeakButton key={suggestion.text} text={suggestion.text} className="-mt-1.5 -mr-2" />
          </div>
          <div className="flex gap-5 text-[15px] font-bold">
            <button
              type="button"
              onClick={() => {
                onChange(suggestion.text);
                setHidden(true);
              }}
              className="min-h-11 cursor-pointer"
            >
              {t("Use it")}
            </button>
            {list.length > 1 && (
              <button type="button" onClick={() => setIndex(index + 1)} className="min-h-11 cursor-pointer">
                {t("Another one")}
              </button>
            )}
          </div>
        </div>
      ) : (
        isDictionaryAvailable() && (
          <button
            type="button"
            disabled={!meaning || sentences.isPending}
            onClick={suggest}
            className={cn("flex min-h-11 cursor-pointer items-center gap-2 self-start text-sm font-semibold text-accent disabled:cursor-default disabled:text-muted")}
          >
            <Icon name="talk" size={18} />
            {sentences.isPending ? t("Writing one…") : meaning ? t("Suggest a sentence") : t("Choose a meaning to get a suggestion")}
          </button>
        )
      )}
      {fresh && sentences.isError && (
        <p className="text-sm text-muted">
          {isDailyLimit(sentences.error) ? t("That's all the AI sentences for today. Write yours, or try tomorrow.") : t("No suggestion right now. Try again in a moment.")}
        </p>
      )}
    </div>
  );
}
