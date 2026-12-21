"use client";

import { useState } from "react";
import { Fab, Sheet } from "@/shared/ui";
import { useLearning } from "../application/use-learning";
import { inProgress } from "../domain/learning";
import { Folder } from "./Folder";
import { LearningCaptureForm } from "./LearningCaptureForm";
import { LegacyInbox } from "./LegacyInbox";
import { ProjectsPanel } from "./ProjectsPanel";
import { ConceptRow, TopicsFolder } from "./TopicsFolder";

/**
 * Aprender → Programación: tres carpetas.
 * En curso (lo que estás aprendiendo ahora), Temas (por categoría, con sus conceptos) y Proyectos.
 * Todo se agrega, edita, ordena y borra acá mismo.
 */
export function LearningScreen() {
  const { data } = useLearning();
  const [open, setOpen] = useState({ doing: true, topics: true, projects: false });
  const [capture, setCapture] = useState(false);
  const toggle = (key: keyof typeof open) => setOpen((o) => ({ ...o, [key]: !o[key] }));

  if (!data) return <p className="pt-10 text-sm text-muted">Cargando…</p>;
  const { topics, items, inbox, projects, categories } = data;
  const learned = items.filter((i) => i.status === 2).length;
  const doing = inProgress(topics, items);
  const doingCount = doing.reduce((n, g) => n + g.items.length, 0);

  return (
    <div className="flex flex-col gap-2.5 pb-44 lg:max-w-3xl lg:pb-28">
      <p className="pt-2 text-[13px] font-medium text-muted">
        {learned} {learned === 1 ? "concepto aprendido" : "conceptos aprendidos"} · {doingCount} en curso
      </p>

      <LegacyInbox inbox={inbox} topics={topics} />

      <Folder
        icon="learn"
        title="En curso"
        meta={doingCount === 0 ? "Nada por ahora" : `${doingCount} ${doingCount === 1 ? "concepto" : "conceptos"}`}
        open={open.doing}
        onToggle={() => toggle("doing")}
      >
        {doing.length === 0 ? (
          <p className="px-1 text-sm text-muted">Cuando pongas un concepto en «aprendiendo» (tocá su círculo hasta que quede azul), aparece acá.</p>
        ) : (
          doing.map(({ topic, items: current }) => (
            <div key={topic.id} className="flex flex-col">
              <span className="px-1 pt-1 text-[13px] font-semibold text-muted">{topic.name}</span>
              {current.map((item) => (
                <ConceptRow key={item.id} item={item} />
              ))}
            </div>
          ))
        )}
      </Folder>

      <Folder
        icon="folder"
        title="Temas"
        meta={`${topics.length} ${topics.length === 1 ? "tema" : "temas"}${categories.length ? ` en ${categories.length} ${categories.length === 1 ? "categoría" : "categorías"}` : ""}`}
        open={open.topics}
        onToggle={() => toggle("topics")}
      >
        <TopicsFolder topics={topics} items={items} categories={categories} />
      </Folder>

      <Folder
        icon="folder"
        title="Proyectos"
        meta={projects.length === 0 ? "Ninguno todavía" : `${projects.length} ${projects.length === 1 ? "proyecto" : "proyectos"}`}
        open={open.projects}
        onToggle={() => toggle("projects")}
      >
        <ProjectsPanel projects={projects} />
      </Folder>

      <div className="lg:hidden">
        <Fab label="Anotar algo para aprender" onClick={() => setCapture(true)} />
      </div>
      <Sheet open={capture} onClose={() => setCapture(false)} title="Anotar para aprender">
        {capture && <LearningCaptureForm defaultTarget="concept" onDone={() => setCapture(false)} />}
      </Sheet>
    </div>
  );
}
