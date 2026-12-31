"use client";

import { useState } from "react";
import { useToday } from "@/shared/hooks/use-today";
import { t } from "@/shared/i18n";
import { daysBetween, formatDayShort } from "@/shared/lib/dates";
import { Icon } from "@/shared/ui";
import type { ProjectTask } from "../domain/learning";
import { InlineText } from "./InlineText";

interface CompletedIdeasProps {
  ideas: ProjectTask[];
  onReopen: (task: ProjectTask) => void;
  onRename: (id: string, text: string) => void;
  onDelete: (task: ProjectTask) => void;
}

/** Lo ya hecho de un proyecto, aparte de lo que falta y cerrado hasta que se toca. */
export function CompletedIdeas({ ideas, onReopen, onRename, onDelete }: CompletedIdeasProps) {
  const today = useToday();
  const [open, setOpen] = useState(false);
  const day = (date: string | undefined) => {
    if (!date) return t("Earlier");
    const ago = daysBetween(date, today);
    return ago <= 0 ? t("Today") : ago === 1 ? t("Yesterday") : formatDayShort(date);
  };
  return (
    <section className="border-t border-line-soft pt-1">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-11 w-full cursor-pointer items-center gap-2 px-3 text-left text-sm font-semibold text-muted"
      >
        <span>{t("Completed")}</span>
        <span className="tabular-nums">{ideas.length}</span>
        <Icon name={open ? "chevronUp" : "chevronDown"} size={16} className="ml-auto flex-none" />
      </button>
      {open && (
        <ul aria-label={t("Completed")} className="flex animate-[fade-in_160ms_ease-out] flex-col">
          {ideas.map((task) => (
            <li key={task.id} className="flex items-center pr-3 pl-1">
              <button
                type="button"
                role="checkbox"
                aria-checked="true"
                aria-label={t("{text}: done", { text: task.text })}
                onClick={() => onReopen(task)}
                className="flex size-11 flex-none cursor-pointer items-center justify-center"
              >
                <span className="flex size-6 items-center justify-center rounded-md bg-ok text-white">
                  <Icon name="check" size={14} strokeWidth={3} />
                </span>
              </button>
              <InlineText value={task.text} label={t("Idea")} onSave={(text) => onRename(task.id, text)} onDelete={() => onDelete(task)}>
                <span className="block text-[15px] leading-snug break-words">{task.text}</span>
                <span className="block text-[13px] text-muted">{day(task.doneOn)}</span>
              </InlineText>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
