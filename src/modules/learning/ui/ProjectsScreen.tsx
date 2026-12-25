"use client";

import { useState } from "react";
import { Fab } from "@/shared/ui";
import { useLearning } from "../application/use-learning";
import { ProjectsPanel } from "./ProjectsPanel";

/** Aprendizaje → Proyectos: cada uno se toca para ver sus ideas. En cuál avanzaste hoy se marca desde Hoy. */
export function ProjectsScreen() {
  const { data } = useLearning();
  const [adding, setAdding] = useState(false);
  if (!data) return <p className="pt-10 text-sm text-muted">Loading…</p>;
  return (
    <div className="pt-2 pb-44 lg:pb-28">
      <ProjectsPanel projects={data.projects} adding={adding} onAdding={setAdding} />
      {data.projects.length > 0 && <Fab tone="learn" label="Add a project" onClick={() => setAdding(true)} />}
    </div>
  );
}
