"use client";

import { useState } from "react";
import { Fab, Sheet } from "@/shared/ui";
import { useLearning } from "../application/use-learning";
import { LearningCaptureForm } from "./LearningCaptureForm";
import { ProjectsPanel } from "./ProjectsPanel";

/** Aprendizaje → Proyectos: tus proyectos con sus ideas. En cuál avanzaste hoy se marca desde Hoy. */
export function ProjectsScreen() {
  const { data } = useLearning();
  const [capture, setCapture] = useState(false);
  if (!data) return <p className="pt-10 text-sm text-muted">Cargando…</p>;
  return (
    <div className="flex flex-col gap-3 pt-2 pb-44 lg:pb-28">
      <ProjectsPanel projects={data.projects} />
      <Fab label="Anotar una idea" onClick={() => setCapture(true)} />
      <Sheet open={capture} onClose={() => setCapture(false)} title="Idea para un proyecto">
        {capture && <LearningCaptureForm defaultTarget="idea" onDone={() => setCapture(false)} />}
      </Sheet>
    </div>
  );
}
