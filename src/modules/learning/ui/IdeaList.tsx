"use client";

import type { ReactNode } from "react";
import { SortableList, type DragProps } from "@/shared/ui/SortableList";
import { useLearningActions } from "../application/use-learning";
import { moveIdea, type ProjectTask } from "../domain/learning";

interface IdeaListProps {
  projectId: string;
  /** Las que están a la vista: las demás del proyecto no pierden su lugar al ordenar. */
  ideas: ProjectTask[];
  children: (task: ProjectTask, drag: DragProps) => ReactNode;
}

/** Las ideas de un proyecto, que se ordenan arrastrándolas. */
export function IdeaList({ projectId, ideas, children }: IdeaListProps) {
  const { updateProjectTasks } = useLearningActions();
  return (
    <SortableList
      items={ideas}
      onMove={(fromId, toId) => updateProjectTasks.mutate({ id: projectId, updater: (tasks) => moveIdea(tasks, fromId, toId) })}
      className="gap-1.5 [&>li]:ring-learn"
    >
      {children}
    </SortableList>
  );
}
