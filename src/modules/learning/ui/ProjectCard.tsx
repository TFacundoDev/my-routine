"use client";

import { useState } from "react";
import { newId } from "@/shared/lib/id";
import { cn } from "@/shared/lib/cn";
import { Icon, useConfirm, useToast } from "@/shared/ui";
import { useLearningActions } from "../application/use-learning";
import type { Project, ProjectTask } from "../domain/learning";
import { InlineText } from "./InlineText";
import { OptionsSheet } from "./OptionsSheet";

interface ProjectCardProps {
  project: Project;
  expanded: boolean;
  onToggle: () => void;
}

/** Un proyecto como bloque: cerrado muestra cuántas ideas quedan; al tocarlo se despliegan, con un renglón para anotar otra. */
export function ProjectCard({ project, expanded, onToggle }: ProjectCardProps) {
  const actions = useLearningActions();
  const toast = useToast();
  const confirm = useConfirm();
  const [menu, setMenu] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [showDone, setShowDone] = useState(false);
  const [text, setText] = useState("");
  const pending = project.tasks.filter((t) => !t.done);
  const done = project.tasks.filter((t) => t.done);

  const change = (updater: (tasks: ProjectTask[]) => ProjectTask[]) => actions.updateProjectTasks.mutate({ id: project.id, updater });
  const update = (id: string, changes: Partial<ProjectTask>) => change((tasks) => tasks.map((t) => (t.id === id ? { ...t, ...changes } : t)));
  const removeTask = (task: ProjectTask) => {
    const index = project.tasks.findIndex((t) => t.id === task.id);
    change((tasks) => tasks.filter((t) => t.id !== task.id));
    // Deshacer la vuelve a poner en su lugar.
    toast.showUndo(`“${task.text}” deleted`, () => change((tasks) => [...tasks.slice(0, index), task, ...tasks.slice(index)]));
  };
  const removeProject = async () => {
    if (!(await confirm({ title: `Delete “${project.name}”?`, message: project.tasks.length > 0 ? "Its ideas will be deleted too." : "It has no ideas.", confirmLabel: "Delete" })))
      return;
    actions.deleteProject.mutate(project.id);
    toast.showUndo(`“${project.name}” deleted`, () => actions.restore.mutate({ kind: "project", id: project.id }));
  };

  const row = (task: ProjectTask) => (
    <li key={task.id} className="flex min-h-11 items-center gap-0.5">
      <button
        type="button"
        role="checkbox"
        aria-checked={task.done}
        aria-label={`${task.text}: ${task.done ? "done" : "pending"}`}
        onClick={() => update(task.id, { done: !task.done })}
        className="flex size-11 flex-none cursor-pointer items-center justify-center"
      >
        <span className={cn("flex size-6 items-center justify-center rounded-md border-2", task.done ? "border-ok bg-ok text-white" : "border-line")}>
          {task.done && <Icon name="check" size={14} strokeWidth={3} />}
        </span>
      </button>
      <InlineText
        value={task.text}
        label="Idea"
        onSave={(next) => update(task.id, { text: next })}
        onDelete={() => removeTask(task)}
        className={cn("text-[15px]", task.done && "text-muted line-through")}
      />
    </li>
  );
  return (
    <li className="flex flex-col rounded-3xl bg-surface">
      <div className="flex items-center">
        {renaming ? (
          <div className="flex min-w-0 flex-1 py-2.5 pl-2">
            <InlineText
              value={project.name}
              label="Project name"
              startEditing
              onEditingChange={(e) => !e && setRenaming(false)}
              onSave={(name) => actions.saveProject.mutate({ ...project, name })}
            />
          </div>
        ) : (
          <h2 className="min-w-0 flex-1">
            <button type="button" aria-expanded={expanded} onClick={onToggle} className="flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-3xl py-3 pl-4 text-left">
              <span className="min-w-0 flex-1 truncate font-display text-xl font-bold">{project.name}</span>
              {pending.length > 0 && (
                <span className="flex h-7 min-w-7 flex-none items-center justify-center rounded-full bg-learn-soft px-2 text-sm font-bold text-learn-ink tabular-nums">
                  {pending.length}
                  <span className="sr-only"> {pending.length === 1 ? "idea" : "ideas"} to do</span>
                </span>
              )}
              <Icon name={expanded ? "chevronUp" : "chevronDown"} size={20} className={cn("flex-none text-muted", !expanded && "mr-4")} />
            </button>
          </h2>
        )}
        {expanded && (
          <button
            type="button"
            aria-label={`Options for ${project.name}`}
            onClick={() => setMenu(true)}
            className="mr-1 flex size-11 flex-none cursor-pointer items-center justify-center rounded-xl text-muted hover:text-ink"
          >
            <Icon name="more" size={18} />
          </button>
        )}
      </div>

      {expanded && (
        <div className="flex animate-[fade-in_160ms_ease-out] flex-col px-2 pb-2">
          <ul className="flex flex-col">{pending.map(row)}</ul>
          <form
            className="flex min-h-11 items-center gap-0.5"
            onSubmit={(e) => {
              e.preventDefault();
              const value = text.trim();
              if (!value) return;
              change((tasks) => [...tasks, { id: newId(), text: value, done: false }]);
              setText("");
            }}
          >
            <button
              type="submit"
              aria-label={`Add idea to ${project.name}`}
              disabled={!text.trim()}
              className="flex size-11 flex-none cursor-pointer items-center justify-center text-learn disabled:cursor-default disabled:text-muted"
            >
              <Icon name="plus" size={20} strokeWidth={2.5} />
            </button>
            <input
              aria-label={`New idea for ${project.name}`}
              placeholder="New idea"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="h-11 min-w-0 flex-1 rounded-lg bg-transparent text-[15px] placeholder:text-muted"
            />
          </form>
          {done.length > 0 && (
            <button
              type="button"
              aria-expanded={showDone}
              onClick={() => setShowDone((shown) => !shown)}
              className="min-h-10 cursor-pointer self-start px-3 text-[13px] font-semibold text-muted hover:text-ink"
            >
              {showDone ? "Hide done" : `${done.length} done`}
            </button>
          )}
          {showDone && <ul className="flex flex-col">{done.map(row)}</ul>}
        </div>
      )}

      <OptionsSheet
        title={project.name}
        open={menu}
        onClose={() => setMenu(false)}
        options={[
          { label: "Rename", onSelect: () => setRenaming(true) },
          { label: "Delete project", danger: true, onSelect: () => void removeProject() },
        ]}
      />
    </li>
  );
}
