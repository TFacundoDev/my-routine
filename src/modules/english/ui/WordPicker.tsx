"use client";

import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";
import type { Word } from "../domain/english";

/** Lista para elegir varias palabras, con un máximo opcional. */
export function WordPicker({ words, selected, max, onChange }: { words: Word[]; selected: ReadonlySet<string>; max?: number; onChange: (next: ReadonlySet<string>) => void }) {
  const full = max !== undefined && selected.size >= max;
  const toggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else if (!full) next.add(id);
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
              disabled={!picked && full}
              onClick={() => toggle(w.id)}
              className={cn(
                "flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-left transition-colors disabled:cursor-default disabled:opacity-50",
                picked ? "border-ok bg-ok-soft" : "border-line bg-surface",
              )}
            >
              <span className={cn("flex size-6 flex-none items-center justify-center rounded-md border-2", picked ? "border-ok bg-ok text-white" : "border-line")}>
                {picked && <Icon name="check" size={14} strokeWidth={3} />}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="text-sm font-semibold">{w.word}</span>
                {w.translation.trim() && <span className="truncate text-xs text-muted">{w.translation}</span>}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
