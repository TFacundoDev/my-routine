"use client";

import { useToday } from "@/shared/hooks/use-today";
import { cn } from "@/shared/lib/cn";
import { CheckButton, useToast } from "@/shared/ui";
import { useLearningActions, useStudyDay, useToggleStudy } from "../application/use-learning";
import type { Project } from "../domain/learning";
import { AddInline } from "./AddInline";
import { InlineText } from "./InlineText";

/**
 * Proyectos que vas avanzando: marcás en cuál trabajaste hoy (mañana arranca vacío).
 * Tocar el nombre lo edita; desde ahí también se borra.
 */
export function ProjectsPanel({ projects }: { projects: Project[] }) {
  const date = useToday();
  const day = useStudyDay(date);
  const toggle = useToggleStudy(date);
  const actions = useLearningActions();
  const toast = useToast();
  const workedToday = new Set(day?.entries.filter((e) => e.log.target === "project").map((e) => e.log.refId));

  return (
    <div className="flex flex-col gap-1">
      {projects.length === 0 && <p className="px-1 text-sm text-muted">Todavía no tenés proyectos.</p>}
      <ul className="flex flex-col gap-1.5">
        {projects.map((p) => {
          const done = workedToday.has(p.id);
          return (
            <li key={p.id} className="flex min-h-13 items-center gap-1 rounded-xl border border-line-soft bg-bg py-1 pr-2 pl-1">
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
            </li>
          );
        })}
      </ul>
      {projects.length > 0 && <p className="px-1 pt-1 text-[13px] text-muted">Tildá en cuál avanzaste hoy. Mañana arranca vacío.</p>}
      <AddInline label="Agregar proyecto" placeholder="Ej. mi primera app" onAdd={(name) => actions.addProject.mutate(name)} />
    </div>
  );
}
