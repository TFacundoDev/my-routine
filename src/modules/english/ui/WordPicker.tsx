"use client";

import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";
import type { Word } from "../domain/english";

/** Lista para elegir varias palabras tocándolas. */
export function WordPicker({ words, selected, onChange }: { words: Word[]; selected: ReadonlySet<string>; onChange: (next: ReadonlySet<string>) => void }) {
  const toggle = (id: string) => {
    const next = new Set(selected);
    if (!next.delete(id)) next.add(id);
    onChange(next);
  };
  return (
    <ul className="flex flex-col gap-1.5">
      {words.map((w) => {
        const picked = selected.has(w.id);
        return (
          <li key={w.id}>
            <button
              type="button"
              aria-pressed={picked}
              onClick={() => toggle(w.id)}
              className={cn(
                "flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl border-2 px-3 py-2 text-left transition-[background-color,transform] active:scale-[0.98]",
                picked ? "border-accent bg-accent-soft text-accent-ink" : "border-transparent bg-bg",
              )}
            >
              <span className={cn("flex size-7 flex-none items-center justify-center rounded-full border-2", picked ? "border-accent bg-accent text-bg" : "border-line")}>
                {picked && <Icon name="check" size={16} strokeWidth={3} className="animate-[bounce-in_320ms_ease-out]" />}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="text-base font-semibold">{w.word}</span>
                <span className={cn("truncate text-sm", !picked && "text-muted", !w.translation.trim() && "italic")}>{w.translation.trim() || t("No meaning yet")}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
