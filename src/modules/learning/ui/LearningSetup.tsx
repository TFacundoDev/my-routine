"use client";

import { useLearning } from "../application/use-learning";
import { ProjectsPanel } from "./ProjectsPanel";
import { TopicsFolder } from "./TopicsFolder";

/** Para la guía de primer uso: cargar temas (con categorías) y proyectos, igual que en Aprender. */
export function LearningSetup() {
  const { data } = useLearning();
  if (!data) return null;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <h3 className="text-[15px] font-semibold">Temas</h3>
        <TopicsFolder topics={data.topics} items={data.items} categories={data.categories} />
      </div>
      <div className="flex flex-col gap-1.5">
        <h3 className="text-[15px] font-semibold">Proyectos</h3>
        <ProjectsPanel projects={data.projects} />
      </div>
    </div>
  );
}
