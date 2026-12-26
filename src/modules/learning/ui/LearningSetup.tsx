"use client";

import { useState } from "react";
import { Button } from "@/shared/ui";
import { useLearning } from "../application/use-learning";
import { ProjectsPanel } from "./ProjectsPanel";
import { TopicsFolder } from "./TopicsFolder";

/** Para la guía de primer uso: cargar temas (con categorías) y proyectos, igual que en Aprendizaje. */
export function LearningSetup() {
  const { data } = useLearning();
  const [adding, setAdding] = useState(false);
  if (!data) return null;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <h3 className="text-[15px] font-semibold">Topics</h3>
        <TopicsFolder topics={data.topics} items={data.items} categories={data.categories} />
      </div>
      <div className="flex flex-col gap-1.5">
        <h3 className="text-[15px] font-semibold">Projects</h3>
        <ProjectsPanel projects={data.projects} adding={adding} onAdding={setAdding} stacked />
        {data.projects.length > 0 && <Button onClick={() => setAdding(true)}>Add a project</Button>}
      </div>
    </div>
  );
}
