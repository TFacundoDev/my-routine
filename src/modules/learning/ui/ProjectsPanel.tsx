"use client";

import { useState } from "react";
import { Button, Icon, Sheet, TextField } from "@/shared/ui";
import { useLearningActions } from "../application/use-learning";
import type { Project } from "../domain/learning";
import { CompletedIdeas } from "./CompletedIdeas";
import { ProjectCard } from "./ProjectCard";
import { ProjectsEditor } from "./ProjectsEditor";

/** Tus proyectos como bloques que se despliegan (uno a la vez), y la ventana para sumar uno. Lo usan Proyectos y la guía de primer uso. */
export function ProjectsPanel({ projects, adding, onAdding }: { projects: Project[]; adding: boolean; onAdding: (adding: boolean) => void }) {
  const actions = useLearningActions();
  const [open, setOpen] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  if (editing && projects.length > 0) return <ProjectsEditor projects={projects} onDone={() => setEditing(false)} />;
  return (
    <>
      {projects.length === 0 ? (
        <section className="flex min-h-48 flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed border-line p-6 text-center">
          <Icon name="folder" size={32} className="text-muted" />
          <p className="font-display text-xl font-bold">What are you working on?</p>
          <Button variant="primary" size="lg" onClick={() => onAdding(true)}>
            Add a project
          </Button>
        </section>
      ) : (
        <div className="flex flex-col gap-1">
          <ul className="grid items-start gap-2 lg:grid-cols-2">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} expanded={open === p.id} onToggle={() => setOpen(open === p.id ? null : p.id)} />
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="flex min-h-11 cursor-pointer items-center gap-2 self-start px-2 text-sm font-semibold text-muted hover:text-ink"
          >
            <Icon name="edit" size={16} />
            Edit projects
          </button>
          <CompletedIdeas projects={projects} />
        </div>
      )}
      <Sheet open={adding} onClose={() => onAdding(false)} title="New project">
        <NewProject
          onAdd={(name) => {
            // Queda abierto, listo para anotarle ideas.
            actions.addProject.mutate(name, { onSuccess: (project) => setOpen(project.id) });
            onAdding(false);
          }}
        />
      </Sheet>
    </>
  );
}

function NewProject({ onAdd }: { onAdd: (name: string) => void }) {
  const [name, setName] = useState("");
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) onAdd(name.trim());
      }}
    >
      <TextField label="Name" placeholder="e.g. my first app" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
      <Button type="submit" variant="primary" size="lg" disabled={!name.trim()}>
        Add
      </Button>
    </form>
  );
}
