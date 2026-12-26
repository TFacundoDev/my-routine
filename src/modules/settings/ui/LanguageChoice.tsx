"use client";

import { language as current, LANGUAGE_NAMES, LANGUAGES, t, type Language } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";

const GREETING: Record<Language, string> = { en: "Hello!", es: "¡Hola!" };

interface LanguageChoiceProps {
  value: Language;
  onChange: (language: Language) => void;
}

/** Elegir el idioma: cada uno saluda en el suyo, así se reconoce aunque no entiendas el otro. */
export function LanguageChoice({ value, onChange }: LanguageChoiceProps) {
  // Primero el que ya se está usando.
  const options = [...LANGUAGES].sort((a, b) => Number(b === current) - Number(a === current));
  return (
    <div role="radiogroup" aria-label={t("Language")} className="grid grid-cols-2 gap-2.5">
      {options.map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            lang={option}
            aria-checked={active}
            aria-label={LANGUAGE_NAMES[option]}
            onClick={() => onChange(option)}
            className={cn(
              "flex min-h-32 cursor-pointer flex-col justify-between rounded-3xl p-4 text-left transition-[background-color,transform] active:scale-[0.97]",
              active ? "bg-accent text-bg" : "bg-surface text-ink",
            )}
          >
            <span className="font-display text-[28px] leading-tight font-bold">{GREETING[option]}</span>
            <span className="flex min-h-6 items-center justify-between text-[15px] font-semibold">
              {LANGUAGE_NAMES[option]}
              {active && <Icon name="check" size={20} strokeWidth={3} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
