"use client";

import { useState } from "react";
import { useToday } from "@/shared/hooks/use-today";
import { newId } from "@/shared/lib/id";
import { cn } from "@/shared/lib/cn";
import { CheckButton, Icon, useToast } from "@/shared/ui";
import { useLearningActions, useStudyDay, useToggleStudy } from "../application/use-learning";
import type { Project, ProjectTask } from "../domain/learning";
import { AddInline } from "./AddInline";
import { InlineText } from "./InlineText";

/**
 * Proyectos que vas avanzando: marcás en cuál trabajaste hoy (mañana arranca vacío).
 * Cada uno se despliega con sus ideas (cambios o cosas para agregar), que se tildan al hacerlas.
 * Tocar un nombre o una idea lo edita; desde ahí también se borra.
 */
export function ProjectsPanel({ projects }: { projects: Project[] }) {
  const date = useToday();
  const day = useStudyDay(date);
  const toggle = useToggleStudy(date);
  const actions = useLearningActions();
  const toast = useToast();
  const [openId, setOpenId] = useState<string | null>(null);
  const workedToday = new Set(day?.entries.filter((e) => e.log.target === "project").map((e) => e.log.refId));

  return (
    <div className="flex flex-col gap-1">
      {projects.length === 0 && <p className="px-1 text-sm text-muted">Todavía no tenés proyectos.</p>}
      <ul className="flex flex-col gap-1.5">
        {projects.map((p) => {
          const done = workedToday.has(p.id);
          const open = openId === p.id;
          const pending = p.tasks.filter((t) => !t.done).length;
          return (
            <li key={p.id} className="rounded-xl border border-line-soft bg-bg">
              <div className="flex min-h-13 items-center gap-1 py-1 pr-1 pl-1">
                <CheckButton checked={done} onToggle={() => toggle.mutate({ target: "project", refId: p.id })} label={`Avancé ${p.name} hoy`} />
                <InlineText
                  value={p.name}
                  label="Nombre del proyecto"
                  onSave={(name) => actions.saveProject.mutate({ ...p, name })}
                  onDelete={() => {
                    actions.deleteProject.mutate(p.id);
                    toast.showUndo(`«${p.name}» borrado`, () => actions.restore.mutate({ kind: "project", id: p.id }));
                  }}
                  className={cn("text-[15px] font-semibold", done && "text-muted")}
                />
                <button
                  type="button"
                  aria-expanded={open}
                  aria-label={`Ideas de ${p.name}: ${pending} pendientes`}
                  onClick={() => setOpenId(open ? null : p.id)}
                  className="flex min-h-11 flex-none cursor-pointer items-center gap-1 rounded-lg px-2 text-[13px] font-semibold text-muted hover:bg-surface-muted"
                >
                  {pending > 0 ? `${pending} ${pending === 1 ? "idea" : "ideas"}` : "Ideas"}
                  <Icon name={open ? "chevronUp" : "chevronDown"} size={16} />
                </button>
              </div>
              {open && <ProjectTasks project={p} />}
            </li>
          );
        })}
      </ul>
      {projects.length > 0 && <p className="px-1 pt-1 text-[13px] text-muted">Tildá en cuál avanzaste hoy. Mañana arranca vacío.</p>}
      <AddInline label="Agregar proyecto" placeholder="Ej. mi primera app" onAdd={(name) => actions.addProject.mutate(name)} />
    </div>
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
