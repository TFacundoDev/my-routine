"use client";

import { useState } from "react";
import { useToday } from "@/shared/hooks/use-today";
import { plural, t } from "@/shared/i18n";
import { newId } from "@/shared/lib/id";
import { cn } from "@/shared/lib/cn";
import { AddField, useToast } from "@/shared/ui";
import type { DragProps } from "@/shared/ui/SortableList";
import { useLearningActions, useToggleIdea } from "../application/use-learning";
import { completedIdeas, type Project, type ProjectTask } from "../domain/learning";
import { ideasAsText, type ListLine } from "../domain/text-list";
import { CompletedIdeas } from "./CompletedIdeas";
import { IdeaList } from "./IdeaList";
import { InlineText } from "./InlineText";
import { ListTools, pastedList } from "./ListTools";

/** Lo que falta de un proyecto, con un renglón para anotar otra idea. Las que se tildan pasan a Completadas, abajo. */
export function ProjectIdeas({ project }: { project: Project }) {
  const actions = useLearningActions();
  const toast = useToast();
  const [pasting, setPasting] = useState<string | null>(null);
  const today = useToday();
  const toggleIdea = useToggleIdea(today);

  const change = (updater: (tasks: ProjectTask[]) => ProjectTask[]) => actions.updateProjectTasks.mutate({ id: project.id, updater });
  const rename = (id: string, text: string) => change((tasks) => tasks.map((t) => (t.id === id ? { ...t, text } : t)));
  const removeTask = (task: ProjectTask) => {
    const index = project.tasks.findIndex((t) => t.id === task.id);
    change((tasks) => tasks.filter((t) => t.id !== task.id));
    // Deshacer la vuelve a poner en su lugar.
    toast.showUndo(t("“{text}” deleted", { text: task.text }), () => change((tasks) => [...tasks.slice(0, index), task, ...tasks.slice(index)]));
  };

  const setDone = (task: ProjectTask, done: boolean) => toggleIdea.mutate({ projectId: project.id, taskId: task.id, done });
  const complete = (task: ProjectTask) => {
    setDone(task, true);
    toast.showUndo(t("“{text}” completed", { text: task.text }), () => setDone(task, false));
  };
  const pending = project.tasks.filter((task) => !task.done);
  const completed = completedIdeas(project);

  const addLines = (lines: ListLine[]) => {
    const added = lines.map((line) => ({ id: newId(), ...line }));
    change((tasks) => [...tasks, ...added]);
    toast.showUndo(plural(added.length, "{count} idea added", "{count} ideas added"), () => change((tasks) => tasks.filter((task) => !added.some((a) => a.id === task.id))));
  };

  const row = (task: ProjectTask, drag: DragProps) => (
    <li {...drag} className={cn("flex min-h-13 items-center rounded-2xl bg-bg pr-3 pl-1", drag.className)}>
      <button
        type="button"
        role="checkbox"
        aria-checked="false"
        aria-label={`${task.text}: ${t("pending")}`}
        onClick={() => complete(task)}
        className="flex size-11 flex-none cursor-pointer items-center justify-center"
      >
        <span className="size-6 rounded-md border-2 border-line" />
      </button>
      <InlineText value={task.text} label={t("Idea")} onSave={(next) => rename(task.id, next)} onDelete={() => removeTask(task)} className="text-[15px] leading-snug" />
    </li>
  );
  return (
    <div className="flex flex-col gap-1.5">
      <IdeaList projectId={project.id} ideas={pending}>
        {row}
      </IdeaList>
      <AddField
        tone="learn"
        label={t("New idea for {name}", { name: project.name })}
        addLabel={t("Add idea to {name}", { name: project.name })}
        placeholder={t("New idea")}
        onAdd={(text) => change((tasks) => [...tasks, { id: newId(), text, done: false }])}
        onPaste={(e) => setPasting(pastedList(e))}
        keep={`idea:${project.id}`}
      />
      <ListTools
        name={project.name}
        text={ideasAsText(project.tasks)}
        existing={project.tasks.map((task) => task.text)}
        onAdd={addLines}
        placeholder={"Dark mode\nLogin with Google\nExport to PDF"}
        pasting={pasting}
        onPasting={setPasting}
      />
      {completed.length > 0 && <CompletedIdeas ideas={completed} onReopen={(task) => setDone(task, false)} onRename={rename} onDelete={removeTask} />}
    </div>
  );
}
