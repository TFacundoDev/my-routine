"use client";

import { useState } from "react";
import { useToday } from "@/shared/hooks/use-today";
import { t } from "@/shared/i18n";
import { formatDayShort, daysBetween } from "@/shared/lib/dates";
import { Icon, useToast } from "@/shared/ui";
import { useToggleIdea } from "../application/use-learning";
import type { CompletedDay, Project, ProjectTask } from "../domain/learning";

/** Cuántos días se muestran de entrada. */
const DAYS = 7;

/** Todo lo que ya hiciste en tus proyectos, por día. Las ideas llegan acá cuando termina el día en que las tildaste. */
export function CompletedIdeas({ days }: { days: CompletedDay[] }) {
  const today = useToday();
  const toggleIdea = useToggleIdea(today);
  const toast = useToast();
  const [all, setAll] = useState(false);

  const reopen = (project: Project, task: ProjectTask) =>
    toggleIdea.mutate({ projectId: project.id, taskId: task.id, done: false }, { onSuccess: () => toast.show({ message: t("Back in {name}", { name: project.name }) }) });

  return (
    <div className="flex flex-col gap-4">
      {(all ? days : days.slice(0, DAYS)).map(({ date, ideas }) => (
        <div key={date ?? "before"} className="flex flex-col gap-1.5">
          <h3 className="px-1 text-[13px] font-semibold text-muted">{date === null ? t("Earlier") : daysBetween(date, today) === 1 ? t("Yesterday") : formatDayShort(date)}</h3>
          <ul className="flex flex-col gap-1.5">
            {ideas.map(({ project, task }) => (
              <li key={task.id} className="flex min-h-13 items-center rounded-2xl bg-bg pr-3 pl-1">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked="true"
                  aria-label={t("{text}: done", { text: task.text })}
                  onClick={() => reopen(project, task)}
                  className="flex size-11 flex-none cursor-pointer items-center justify-center"
                >
                  <span className="flex size-6 items-center justify-center rounded-md bg-ok text-white">
                    <Icon name="check" size={14} strokeWidth={3} />
                  </span>
                </button>
                <span className="flex min-w-0 flex-1 flex-col py-2">
                  <span className="text-[15px] leading-snug break-words">{task.text}</span>
                  <span className="text-[13px] text-muted">{project.name}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {!all && days.length > DAYS && (
        <button type="button" onClick={() => setAll(true)} className="min-h-11 cursor-pointer self-start px-2 text-sm font-semibold text-learn">
          {t("Show all")}
        </button>
      )}
    </div>
  );
}
