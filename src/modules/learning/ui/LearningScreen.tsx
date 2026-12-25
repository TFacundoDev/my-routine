"use client";

import { useState } from "react";
import { Fab, Sheet, TabPanel, Tabs } from "@/shared/ui";
import { useLearning } from "../application/use-learning";
import { inProgress } from "../domain/learning";
import { LearningCaptureForm } from "./LearningCaptureForm";
import { LegacyInbox } from "./LegacyInbox";
import { ProjectsPanel } from "./ProjectsPanel";
import { ConceptRow, TopicsFolder } from "./TopicsFolder";

type Section = "doing" | "topics" | "projects";

/**
 * Aprender → Programación: tres pestañas.
 * En curso (lo que estás aprendiendo ahora), Temas (por categoría, con sus conceptos) y Proyectos.
 * Todo se agrega, edita, ordena y borra acá mismo.
 */
export function LearningScreen() {
  const { data } = useLearning();
  // Sin elegir pestaña todavía: "En curso" si hay algo, si no "Temas".
  const [tab, setTab] = useState<Section | null>(null);
  const [capture, setCapture] = useState(false);

  if (!data) return <p className="pt-10 text-sm text-muted">Cargando…</p>;
  const { topics, items, inbox, projects, categories } = data;
  const learned = items.filter((i) => i.status === 2).length;
  const doing = inProgress(topics, items);
  const doingCount = doing.reduce((n, g) => n + g.items.length, 0);

  const section = tab ?? (doingCount > 0 ? "doing" : "topics");

  return (
    <div className="flex flex-col gap-2.5 pb-44 lg:max-w-3xl lg:pb-28">
      <p className="pt-2 text-[13px] font-medium text-muted">
        {learned} {learned === 1 ? "concepto aprendido" : "conceptos aprendidos"} · {doingCount} en curso
      </p>

      <LegacyInbox inbox={inbox} topics={topics} />

      <Tabs
        idPrefix="learning"
        label="Secciones de aprendizaje"
        value={section}
        onChange={setTab}
        tabs={[
          { value: "doing", label: "En curso" },
          { value: "topics", label: "Temas" },
          { value: "projects", label: "Proyectos" },
        ]}
      />
      <TabPanel idPrefix="learning" value={section}>
        {section === "doing" &&
          (doing.length === 0 ? (
            <p className="px-1 py-3 text-sm text-muted">Nada en curso. En Temas, tocá el círculo de un concepto hasta que diga «En curso».</p>
          ) : (
            doing.map(({ topic, items: current }) => (
              <div key={topic.id} className="flex flex-col rounded-2xl bg-surface px-3 py-2">
                <span className="text-[13px] font-bold tracking-wider text-muted uppercase">{topic.name}</span>
                {current.map((item) => (
                  <ConceptRow key={item.id} item={item} />
                ))}
              </div>
            ))
          ))}
        {section === "topics" && <TopicsFolder topics={topics} items={items} categories={categories} />}
        {section === "projects" && <ProjectsPanel projects={projects} />}
      </TabPanel>

      <Fab label="Anotar algo para aprender" onClick={() => setCapture(true)} />
      <Sheet open={capture} onClose={() => setCapture(false)} title="Anotar para aprender">
        {capture && <LearningCaptureForm defaultTarget={section === "projects" ? "idea" : "concept"} onDone={() => setCapture(false)} />}
      </Sheet>
    </div>
  );
}
