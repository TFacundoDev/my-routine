"use client";

import { useState } from "react";
import { Button, Icon, Sheet, TextField } from "@/shared/ui";
import { useLearningActions } from "../application/use-learning";
import type { Project } from "../domain/learning";
import { ProjectCard } from "./ProjectCard";

/** Tus proyectos en tarjetas, y la ventana para sumar uno. Lo usan Proyectos y la guía de primer uso. */
export function ProjectsPanel({ projects, adding, onAdding }: { projects: Project[]; adding: boolean; onAdding: (adding: boolean) => void }) {
  return (
    <>
      {projects.length === 0 ? (
        <section className="flex min-h-48 flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed border-line p-6 text-center">
          <Icon name="folder" size={32} className="text-muted" />
          <p className="font-display text-xl font-bold">¿En qué estás trabajando?</p>
          <Button variant="primary" size="lg" onClick={() => onAdding(true)}>
            Agregar un proyecto
          </Button>
        </section>
      ) : (
        <ul className="grid items-start gap-3 lg:grid-cols-2">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </ul>
      )}
      <Sheet open={adding} onClose={() => onAdding(false)} title="Nuevo proyecto">
        <NewProject onDone={() => onAdding(false)} />
      </Sheet>
    </>
  );
}

function NewProject({ onDone }: { onDone: () => void }) {
  const actions = useLearningActions();
  const [name, setName] = useState("");
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        actions.addProject.mutate(name.trim());
        onDone();
      }}
    >
      <TextField label="Nombre" placeholder="Ej. mi primera app" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
      <Button type="submit" variant="primary" size="lg" disabled={!name.trim()}>
        Agregar
      </Button>
    </form>
  );
}
