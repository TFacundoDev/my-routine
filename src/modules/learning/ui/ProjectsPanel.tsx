"use client";

import { useState } from "react";
import { useToday } from "@/shared/hooks/use-today";
import { Button, CheckButton, Icon } from "@/shared/ui";
import { useStudyDay, useToggleStudy } from "../application/use-learning";
import type { Project } from "../domain/learning";

interface ProjectsPanelProps {
  projects: Project[];
  onAdd: (name: string) => void;
  onRename: (project: Project, name: string) => void;
  onDelete: (project: Project) => void;
}

/**
 * Proyectos en los que vas avanzando. La lista se mantiene;
 * el tilde de "hoy" se reinicia cada día.
 */
export function ProjectsPanel({ projects, onAdd, onRename, onDelete }: ProjectsPanelProps) {
  const date = useToday();
  const day = useStudyDay(date);
  const toggle = useToggleStudy(date);
  const [draft, setDraft] = useState("");
  const workedToday = new Set(day?.entries.filter((e) => e.log.target === "project").map((e) => e.log.refId));

  return (
    <div className="flex flex-col gap-2">
      {projects.length === 0 ? (
        <p className="text-sm text-muted">Agregá los proyectos que vas avanzando. En Hoy, el bloque de aprendizaje te deja elegir en cuál trabajaste.</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {projects.map((p) => (
            <li key={p.id} className="flex items-center gap-2 rounded-xl border border-line bg-surface py-1 pr-1 pl-1">
              <CheckButton checked={workedToday.has(p.id)} onToggle={() => toggle.mutate({ target: "project", refId: p.id })} label={`Avancé ${p.name} hoy`} />
              <input
                key={p.name}
                aria-label="Nombre del proyecto"
                defaultValue={p.name}
                onBlur={(e) => {
                  const name = e.target.value.trim();
                  if (name && name !== p.name) onRename(p, name);
                  else e.target.value = p.name;
                }}
                className="h-11 min-w-0 flex-1 bg-transparent px-1 text-[15px] outline-none"
              />
              <button
                type="button"
                aria-label={`Quitar ${p.name}`}
                onClick={() => onDelete(p)}
                className="flex size-11 flex-none cursor-pointer items-center justify-center text-muted"
              >
                <Icon name="close" size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.trim()) return;
          onAdd(draft);
          setDraft("");
        }}
      >
        <input
          aria-label="Nuevo proyecto"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ej. Juntada, CVA Muebles…"
          className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-[15px]"
        />
        <Button type="submit" className="h-12">
          Agregar
        </Button>
      </form>
      {projects.length > 0 && <p className="text-[13px] text-muted">El tilde marca en qué avanzaste hoy. Mañana arranca vacío.</p>}
    </div>
  );
}
