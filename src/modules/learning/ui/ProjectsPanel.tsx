"use client";

import { useState } from "react";
import { newId } from "@/shared/lib/id";
import { cn } from "@/shared/lib/cn";
import { Icon, useConfirm, useToast } from "@/shared/ui";
import { useLearningActions } from "../application/use-learning";
import type { Project, ProjectTask } from "../domain/learning";
import { AddInline } from "./AddInline";
import { InlineText } from "./InlineText";
import { OptionsSheet } from "./OptionsSheet";

/** Tus proyectos: cada tarjeta se abre con sus ideas (cambios o cosas para agregar), que se tildan al hacerlas. */
export function ProjectsPanel({ projects }: { projects: Project[] }) {
  const actions = useLearningActions();
  return (
    <div className="flex flex-col gap-2">
      {projects.length === 0 && <p className="px-1 text-sm text-muted">Todavía no tenés proyectos. Agregá uno y anotá ahí las ideas que se te ocurran.</p>}
      <ul className="grid items-start gap-2.5 lg:grid-cols-2">
        {projects.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </ul>
      <AddInline label="Agregar proyecto" placeholder="Ej. mi primera app" onAdd={(name) => actions.addProject.mutate(name)} />
    </div>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const actions = useLearningActions();
  const toast = useToast();
  const confirm = useConfirm();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const total = project.tasks.length;
  const pending = project.tasks.filter((t) => !t.done).length;
  const summary = total === 0 ? "Sin ideas todavía" : pending === 0 ? "Todas las ideas hechas" : `${pending} ${pending === 1 ? "idea pendiente" : "ideas pendientes"}`;

  const remove = async () => {
    if (!(await confirm({ title: `¿Borrar «${project.name}»?`, message: total > 0 ? "Se borran también sus ideas." : "No tiene ideas.", confirmLabel: "Borrar" }))) return;
    actions.deleteProject.mutate(project.id);
    toast.showUndo(`«${project.name}» borrado`, () => actions.restore.mutate({ kind: "project", id: project.id }));
  };

  return (
    <li className="rounded-2xl bg-surface">
      <div className="flex items-center pr-1 pl-3">
        {renaming ? (
          <InlineText
            value={project.name}
            label="Nombre del proyecto"
            startEditing
            onEditingChange={(e) => !e && setRenaming(false)}
            onSave={(name) => actions.saveProject.mutate({ ...project, name })}
          />
        ) : (
          <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex min-h-16 min-w-0 flex-1 cursor-pointer items-center gap-3 py-2.5 text-left">
            <Icon name={open ? "chevronDown" : "chevronRight"} size={18} className="flex-none text-muted" />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-base font-bold">{project.name}</span>
              <span className="text-[13px] text-muted">{summary}</span>
            </span>
          </button>
        )}
        <button
          type="button"
          aria-label={`Opciones de ${project.name}`}
          onClick={() => setMenu(true)}
          className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-surface-muted"
        >
          <Icon name="more" size={18} />
        </button>
      </div>
      {open && <ProjectTasks project={project} />}
      <OptionsSheet
        title={project.name}
        open={menu}
        onClose={() => setMenu(false)}
        options={[
          { label: "Cambiar el nombre", onSelect: () => setRenaming(true) },
          { label: "Borrar proyecto", danger: true, onSelect: () => void remove() },
        ]}
      />
    </li>
  );
}

/** Ideas de un proyecto: las pendientes arriba; las hechas, plegadas abajo. */
function ProjectTasks({ project }: { project: Project }) {
  const actions = useLearningActions();
  const toast = useToast();
  const [showDone, setShowDone] = useState(false);
  const pending = project.tasks.filter((t) => !t.done);
  const done = project.tasks.filter((t) => t.done);
  const change = (updater: (tasks: ProjectTask[]) => ProjectTask[]) => actions.updateProjectTasks.mutate({ id: project.id, updater });
  const update = (id: string, changes: Partial<ProjectTask>) => change((tasks) => tasks.map((t) => (t.id === id ? { ...t, ...changes } : t)));
  const remove = (task: ProjectTask) => {
    const index = project.tasks.findIndex((t) => t.id === task.id);
    change((tasks) => tasks.filter((t) => t.id !== task.id));
    // Deshacer la vuelve a poner en su lugar.
    toast.showUndo(`«${task.text}» borrada`, () => change((tasks) => [...tasks.slice(0, index), task, ...tasks.slice(index)]));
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
        <span className={cn("flex size-6 items-center justify-center rounded-md border-2", task.done ? "border-ok bg-ok text-white" : "border-line bg-surface")}>
          {task.done && <Icon name="check" size={14} strokeWidth={3} />}
        </span>
      </button>
      <InlineText
        value={task.text}
        label="Idea"
        onSave={(text) => update(task.id, { text })}
        onDelete={() => remove(task)}
        className={cn("text-[15px]", task.done && "text-muted line-through")}
      />
    </li>
  );

  return (
    <div className="flex flex-col pr-2 pb-2 pl-1">
      {project.tasks.length === 0 && <p className="px-2 pb-1 text-[13px] text-muted">Anotá cambios que querés hacer o cosas para agregar.</p>}
      <ul className="flex flex-col">{pending.map(row)}</ul>
      <div className="pl-2">
        <AddInline
          label="Agregar idea"
          placeholder="Ej. agregar modo oscuro, arreglar el login"
          onAdd={(text) => change((tasks) => [...tasks, { id: newId(), text, done: false }])}
        />
      </div>
      {done.length > 0 && (
        <>
          <button
            type="button"
            aria-expanded={showDone}
            onClick={() => setShowDone((s) => !s)}
            className="flex min-h-10 cursor-pointer items-center gap-1 self-start px-2 text-[13px] font-semibold text-muted"
          >
            {showDone ? "Ocultar" : "Ver"} {done.length} {done.length === 1 ? "hecha" : "hechas"}
            <Icon name={showDone ? "chevronUp" : "chevronDown"} size={14} />
          </button>
          {showDone && <ul className="flex flex-col">{done.map(row)}</ul>}
        </>
      )}
    </div>
  );
}
