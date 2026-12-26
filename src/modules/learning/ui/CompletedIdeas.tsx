"use client";

import { useState } from "react";
import { useToday } from "@/shared/hooks/use-today";
import { formatDayShort, daysBetween } from "@/shared/lib/dates";
import { Icon, useToast } from "@/shared/ui";
import { useToggleIdea } from "../application/use-learning";
import { completedIdeas, type Project, type ProjectTask } from "../domain/learning";

/** Cuántos días se muestran de entrada. */
const DAYS = 7;

/** Todo lo que ya hiciste en tus proyectos, por día. Las ideas llegan acá cuando termina el día en que las tildaste. */
export function CompletedIdeas({ projects }: { projects: Project[] }) {
  const today = useToday();
  const toggleIdea = useToggleIdea(today);
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  const days = completedIdeas(projects, today);
  const total = days.reduce((sum, day) => sum + day.ideas.length, 0);
  if (total === 0) return null;

  const reopen = (project: Project, task: ProjectTask) =>
    toggleIdea.mutate({ projectId: project.id, taskId: task.id, done: false }, { onSuccess: () => toast.show({ message: `Back in ${project.name}` }) });

  return (
    <section className="flex flex-col rounded-2xl bg-surface">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex min-h-12 w-full cursor-pointer items-center gap-2.5 rounded-2xl px-4 py-2 text-left"
        >
          <span className="flex size-6 flex-none items-center justify-center rounded-md bg-ok text-white">
            <Icon name="check" size={14} strokeWidth={3} />
          </span>
          <span className="flex-1 text-base font-semibold">Completed</span>
          <span className="flex-none text-sm font-semibold text-ok tabular-nums">{total}</span>
          <Icon name={open ? "chevronUp" : "chevronDown"} size={18} className="flex-none text-muted" />
        </button>
      </h2>
      {open && (
        <div className="flex animate-[fade-in_160ms_ease-out] flex-col gap-3 px-2 pb-3">
          {(all ? days : days.slice(0, DAYS)).map(({ date, ideas }) => (
            <div key={date ?? "before"} className="flex flex-col">
              <h3 className="px-2 text-[13px] font-semibold text-muted">{date === null ? "Earlier" : daysBetween(date, today) === 1 ? "Yesterday" : formatDayShort(date)}</h3>
              <ul className="flex flex-col">
                {ideas.map(({ project, task }) => (
                  <li key={task.id} className="flex min-h-11 items-center gap-0.5">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked="true"
                      aria-label={`${task.text}: done`}
                      onClick={() => reopen(project, task)}
                      className="flex size-11 flex-none cursor-pointer items-center justify-center"
                    >
                      <span className="flex size-6 items-center justify-center rounded-md bg-ok text-white">
                        <Icon name="check" size={14} strokeWidth={3} />
                      </span>
                    </button>
                    <span className="flex min-w-0 flex-1 flex-col py-1.5 pr-2">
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
              Show all
            </button>
          )}
        </div>
      )}
    </section>
  );
}
