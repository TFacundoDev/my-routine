"use client";

import { useToday } from "@/shared/hooks/use-today";
import { cn } from "@/shared/lib/cn";
import { CheckButton } from "@/shared/ui";
import { useStudyDay, useToggleStudy } from "../application/use-learning";
import type { Project } from "../domain/learning";

/**
 * Proyectos que vas avanzando: acá solo marcás en cuál trabajaste hoy (mañana arranca vacío).
 * Crear, renombrar o borrar se hace en Ajustes → Aprendizaje.
 */
export function ProjectsPanel({ projects }: { projects: Project[] }) {
  const date = useToday();
  const day = useStudyDay(date);
  const toggle = useToggleStudy(date);
  const workedToday = new Set(day?.entries.filter((e) => e.log.target === "project").map((e) => e.log.refId));

  if (projects.length === 0) return <p className="text-sm text-muted">Todavía no tenés proyectos. Agregalos en Ajustes → Aprendizaje.</p>;
  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col gap-1.5">
        {projects.map((p) => {
          const done = workedToday.has(p.id);
          return (
            <li key={p.id} className="flex min-h-13 items-center gap-2 rounded-xl bg-surface py-1 pr-3 pl-1">
              <CheckButton checked={done} onToggle={() => toggle.mutate({ target: "project", refId: p.id })} label={`Avancé ${p.name} hoy`} />
              <span className={cn("text-[15px] font-semibold", done && "text-muted")}>{p.name}</span>
            </li>
          );
        })}
      </ul>
      <p className="text-[13px] text-muted">Marcá en qué avanzaste hoy. Mañana arranca vacío.</p>
    </div>
  );
}
