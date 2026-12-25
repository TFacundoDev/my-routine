"use client";

import { useState } from "react";
import { newId } from "@/shared/lib/id";
import { cn } from "@/shared/lib/cn";
import { Icon, useConfirm, useToast } from "@/shared/ui";
import { useLearningActions } from "../application/use-learning";
import type { Project, ProjectTask } from "../domain/learning";
import { InlineText } from "./InlineText";
import { OptionsSheet } from "./OptionsSheet";

/** Cuántas ideas pendientes se ven sin desplegar. */
const PREVIEW = 4;

/** Un proyecto como una lista de papel: las ideas a la vista y, al final, un renglón para anotar otra. */
export function ProjectCard({ project }: { project: Project }) {
  const actions = useLearningActions();
  const toast = useToast();
  const confirm = useConfirm();
  const [menu, setMenu] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [showDone, setShowDone] = useState(false);
  const [text, setText] = useState("");
  const pending = project.tasks.filter((t) => !t.done);
  const done = project.tasks.filter((t) => t.done);
  const hidden = showAll ? 0 : Math.max(0, pending.length - PREVIEW);

  const change = (updater: (tasks: ProjectTask[]) => ProjectTask[]) => actions.updateProjectTasks.mutate({ id: project.id, updater });
  const update = (id: string, changes: Partial<ProjectTask>) => change((tasks) => tasks.map((t) => (t.id === id ? { ...t, ...changes } : t)));
  const removeTask = (task: ProjectTask) => {
    const index = project.tasks.findIndex((t) => t.id === task.id);
    change((tasks) => tasks.filter((t) => t.id !== task.id));
    // Deshacer la vuelve a poner en su lugar.
    toast.showUndo(`«${task.text}» borrada`, () => change((tasks) => [...tasks.slice(0, index), task, ...tasks.slice(index)]));
  };
  const removeProject = async () => {
    if (!(await confirm({ title: `¿Borrar «${project.name}»?`, message: project.tasks.length > 0 ? "Se borran también sus ideas." : "No tiene ideas.", confirmLabel: "Borrar" })))
      return;
    actions.deleteProject.mutate(project.id);
    toast.showUndo(`«${project.name}» borrado`, () => actions.restore.mutate({ kind: "project", id: project.id }));
  };

  const row = (task: ProjectTask) => (
    <li key={task.id} className="flex min-h-11 items-center gap-0.5">
      <button
        type="button"
        role="checkbox"
        aria-checked={task.done}
        aria-label={`${task.text}: ${task.done ? "hecha" : "pendiente"}`}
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
  const more = (label: string, onClick: () => void, expanded?: boolean) => (
    <button type="button" aria-expanded={expanded} onClick={onClick} className="min-h-10 cursor-pointer self-start px-3 text-[13px] font-semibold text-muted hover:text-ink">
      {label}
    </button>
  );

  return (
    <li className="flex flex-col rounded-3xl bg-surface p-2">
      <div className="flex items-center gap-1 pl-2">
        {renaming ? (
          <InlineText
            value={project.name}
            label="Nombre del proyecto"
            startEditing
            onEditingChange={(e) => !e && setRenaming(false)}
            onSave={(name) => actions.saveProject.mutate({ ...project, name })}
          />
        ) : (
          <h2 className="min-w-0 flex-1 truncate py-2 font-display text-xl font-bold">{project.name}</h2>
        )}
        <button
          type="button"
          aria-label={`Opciones de ${project.name}`}
          onClick={() => setMenu(true)}
          className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-xl text-muted hover:text-ink"
        >
          <Icon name="more" size={18} />
        </button>
      </div>

      <ul className="flex flex-col">{pending.slice(0, pending.length - hidden).map(row)}</ul>
      {hidden > 0 && more(`Ver ${hidden} más`, () => setShowAll(true))}

      <form
        className="flex min-h-11 items-center gap-0.5"
        onSubmit={(e) => {
          e.preventDefault();
          const value = text.trim();
          if (!value) return;
          change((tasks) => [...tasks, { id: newId(), text: value, done: false }]);
          setText("");
          setShowAll(true);
        }}
      >
        <button
          type="submit"
          aria-label={`Agregar idea a ${project.name}`}
          disabled={!text.trim()}
          className="flex size-11 flex-none cursor-pointer items-center justify-center text-accent disabled:cursor-default disabled:text-muted"
        >
          <Icon name="plus" size={20} strokeWidth={2.5} />
        </button>
        <input
          aria-label={`Nueva idea para ${project.name}`}
          placeholder="Nueva idea"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="h-11 min-w-0 flex-1 rounded-lg bg-transparent text-[15px] placeholder:text-muted"
        />
      </form>

      {done.length > 0 && more(showDone ? "Ocultar hechas" : `${done.length} ${done.length === 1 ? "hecha" : "hechas"}`, () => setShowDone((s) => !s), showDone)}
      {showDone && <ul className="flex flex-col">{done.map(row)}</ul>}

      <OptionsSheet
        title={project.name}
        open={menu}
        onClose={() => setMenu(false)}
        options={[
          { label: "Cambiar el nombre", onSelect: () => setRenaming(true) },
          { label: "Borrar proyecto", danger: true, onSelect: () => void removeProject() },
        ]}
      />
    </li>
  );
}
