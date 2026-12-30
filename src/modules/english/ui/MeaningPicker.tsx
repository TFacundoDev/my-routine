"use client";

import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";
import { isDailyLimit, useMeanings } from "../application/use-dictionary";
import { PART_OF_SPEECH_LABELS, MAX_LOOK_UP, hasMeaning, isSentence, toggleMeaning, toggleTranslation } from "../domain/dictionary";

interface MeaningPickerProps {
  word: string;
  /** Lo escrito en "Meaning"; elegir un significado lo suma o lo saca de ahí. */
  translation: string;
  onChange: (translation: string) => void;
}

/** Los significados del diccionario, con cuándo se usa cada uno. Se puede elegir más de uno. */
export function MeaningPicker(props: MeaningPickerProps) {
  if (props.word.trim().length > MAX_LOOK_UP) return <p className="text-sm text-muted">{t("Too long to translate. Write the meaning yourself.")}</p>;
  return <MeaningList {...props} />;
}

function MeaningList({ word, translation, onChange }: MeaningPickerProps) {
  const { data: meanings, isPending, isError, error, refetch, isFetching } = useMeanings(word);

  if (isPending || (isError && isFetching))
    return (
      <div role="status" aria-label={t("Looking up the meanings")} className="flex flex-col gap-1.5">
        {[0, 1].map((i) => (
          <span key={i} className="h-16 animate-pulse rounded-2xl bg-line-soft" />
        ))}
      </div>
    );
  if (isError && isDailyLimit(error)) return <p className="text-sm text-muted">{t("That's all the AI translations for today. Write the meaning yourself, or try tomorrow.")}</p>;
  if (isError)
    return (
      <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
        {t("The meanings couldn't be loaded.")}
        <button type="button" onClick={() => void refetch()} className="min-h-10 cursor-pointer font-semibold text-accent">
          {t("Try again")}
        </button>
      </p>
    );
  if (meanings.length === 0) return <p className="text-sm text-muted">{t("No meanings found. Check the spelling, or write your own.")}</p>;

  const toggle = isSentence(word) ? toggleTranslation : toggleMeaning;
  return (
    <ul aria-label={t("Meanings of {word}", { word })} className="flex flex-col gap-1.5">
      {meanings.map((m) => {
        const picked = isSentence(word) ? toggleTranslation(translation, m.translation) === "" : hasMeaning(translation, m.translation);
        return (
          <li key={m.translation}>
            <button
              type="button"
              aria-pressed={picked}
              onClick={() => onChange(toggle(translation, m.translation))}
              className={cn(
                "flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left transition-[background-color,transform] active:scale-[0.98]",
                picked ? "bg-accent text-bg" : "bg-surface-muted",
              )}
            >
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-base font-bold break-words">{m.translation}</span>
                  {m.partOfSpeech !== "other" && <span className={cn("text-[13px]", !picked && "text-muted")}>{PART_OF_SPEECH_LABELS[m.partOfSpeech]}</span>}
                </span>
                <span className={cn("text-sm leading-snug", !picked && "text-muted")}>{m.context}</span>
              </span>
              {picked && <Icon name="check" size={20} strokeWidth={3} className="flex-none animate-[bounce-in_320ms_ease-out]" />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
