"use client";

import { useState } from "react";
import { useToday } from "@/shared/hooks/use-today";
import { plural, t } from "@/shared/i18n";
import { newId } from "@/shared/lib/id";
import { cn } from "@/shared/lib/cn";
import { Icon, useToast } from "@/shared/ui";
import type { DragProps } from "@/shared/ui/SortableList";
import { useLearningActions, useToggleIdea } from "../application/use-learning";
import type { Project, ProjectTask } from "../domain/learning";
import { ideasAsText, type ListLine } from "../domain/text-list";
import { IdeaList } from "./IdeaList";
import { InlineText } from "./InlineText";
import { ListTools, pastedList } from "./ListTools";

/** Las ideas de un proyecto, con un renglón para anotar otra. Las que hacés quedan tildadas hasta que termina el día. */
export function ProjectIdeas({ project }: { project: Project }) {
  const actions = useLearningActions();
  const toast = useToast();
  const [text, setText] = useState("");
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
        aria-checked={task.done}
        aria-label={`${task.text}: ${task.done ? t("done") : t("pending")}`}
        onClick={() => toggleIdea.mutate({ projectId: project.id, taskId: task.id, done: !task.done })}
        className="flex size-11 flex-none cursor-pointer items-center justify-center"
      >
        <span className={cn("flex size-6 items-center justify-center rounded-md border-2", task.done ? "border-ok bg-ok text-white" : "border-line")}>
          {task.done && <Icon name="check" size={14} strokeWidth={3} />}
        </span>
      </button>
      <InlineText
        value={task.text}
        label={t("Idea")}
        onSave={(next) => rename(task.id, next)}
        onDelete={() => removeTask(task)}
        className={cn("text-[15px] leading-snug", task.done && "text-muted line-through")}
      />
    </li>
  );
  return (
    <div className="flex flex-col gap-1.5">
      <IdeaList project={project} date={today} className="gap-1.5">
        {row}
      </IdeaList>
      <form
        className="flex min-h-13 items-center rounded-2xl border-2 border-dashed border-line pr-1 pl-3.5 focus-within:border-learn"
        onSubmit={(e) => {
          e.preventDefault();
          const value = text.trim();
          if (!value) return;
          change((tasks) => [...tasks, { id: newId(), text: value, done: false }]);
          setText("");
        }}
      >
        <input
          aria-label={t("New idea for {name}", { name: project.name })}
          placeholder={t("New idea")}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onPaste={(e) => setPasting(pastedList(e))}
          className="h-12 min-w-0 flex-1 bg-transparent text-[15px] placeholder:text-muted focus:outline-none"
        />
        <button
          type="submit"
          aria-label={t("Add idea to {name}", { name: project.name })}
          disabled={!text.trim()}
          className="flex size-11 flex-none cursor-pointer items-center justify-center text-learn disabled:cursor-default disabled:text-muted"
        >
          <Icon name="plus" size={20} strokeWidth={2.5} />
        </button>
      </form>
      <ListTools
        name={project.name}
        text={ideasAsText(project.tasks)}
        existing={project.tasks.map((task) => task.text)}
        onAdd={addLines}
        placeholder={"Dark mode\nLogin with Google\nExport to PDF"}
        pasting={pasting}
        onPasting={setPasting}
      />
    </div>
  );
}
