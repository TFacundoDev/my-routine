"use client";

import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { SortableList, type DragProps } from "@/shared/ui/SortableList";
import { useLearningActions } from "../application/use-learning";
import { moveIdea, openIdeas, type Project, type ProjectTask } from "../domain/learning";

interface IdeaListProps {
  project: Project;
  date: string;
  className?: string;
  children: (task: ProjectTask, drag: DragProps) => ReactNode;
}

/** Las ideas de un proyecto a la vista, que se ordenan arrastrándolas. */
export function IdeaList({ project, date, className, children }: IdeaListProps) {
  const { updateProjectTasks } = useLearningActions();
  return (
    <SortableList
      items={openIdeas(project, date)}
      onMove={(fromId, toId) => updateProjectTasks.mutate({ id: project.id, updater: (tasks) => moveIdea(tasks, fromId, toId) })}
      className={cn("[&>li]:ring-learn", className)}
    >
      {children}
    </SortableList>
  );
}
