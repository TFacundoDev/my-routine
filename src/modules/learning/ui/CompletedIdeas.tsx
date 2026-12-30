"use client";

import { useState } from "react";
import { useToday } from "@/shared/hooks/use-today";
import { t } from "@/shared/i18n";
import { daysBetween, formatDayShort } from "@/shared/lib/dates";
import { Icon, useToast } from "@/shared/ui";
import { useToggleIdea } from "../application/use-learning";
import type { CompletedProject, Project, ProjectTask } from "../domain/learning";

/** Todo lo que ya hiciste, en una carpeta cerrada por proyecto. Las ideas llegan acá cuando termina el día en que las tildaste. */
export function CompletedIdeas({ projects }: { projects: CompletedProject[] }) {
  const today = useToday();
  const toggleIdea = useToggleIdea(today);
  const toast = useToast();
  // Con un solo proyecto no hay nada que elegir.
  const [open, setOpen] = useState<string | null>(projects.length === 1 ? (projects[0]?.project.id ?? null) : null);

  const reopen = (project: Project, task: ProjectTask) =>
    toggleIdea.mutate({ projectId: project.id, taskId: task.id, done: false }, { onSuccess: () => toast.show({ message: t("Back in {name}", { name: project.name }) }) });
  const day = (date: string | undefined) => (!date ? t("Earlier") : daysBetween(date, today) === 1 ? t("Yesterday") : formatDayShort(date));

  return (
    <ul className="flex flex-col gap-2">
      {projects.map(({ project, ideas }) => {
        const expanded = open === project.id;
        return (
          <li key={project.id} className="rounded-2xl bg-bg">
            <h3>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? null : project.id)}
                className="flex min-h-13 w-full cursor-pointer items-center gap-2 px-4 text-left"
              >
                <span className="min-w-0 flex-1 truncate text-base font-semibold">{project.name}</span>
                <span className="flex-none text-sm text-muted tabular-nums">{ideas.length}</span>
                <Icon name={expanded ? "chevronUp" : "chevronDown"} size={18} className="flex-none text-muted" />
              </button>
            </h3>
            {expanded && (
              <ul className="flex animate-[fade-in_160ms_ease-out] flex-col pr-4 pb-2 pl-1.5">
                {ideas.map((task) => (
                  <li key={task.id} className="flex items-center">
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
                    <span className="flex min-w-0 flex-1 flex-col py-1.5">
                      <span className="text-[15px] leading-snug break-words">{task.text}</span>
                      <span className="text-[13px] text-muted">{day(task.doneOn)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}
