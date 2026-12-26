"use client";

import { useState } from "react";
import { useToday } from "@/shared/hooks/use-today";
import { plural, t } from "@/shared/i18n";
import { Button, Icon, Sheet, TextField } from "@/shared/ui";
import { useLearningActions } from "../application/use-learning";
import { completedIdeas, type CompletedDay, type Project } from "../domain/learning";
import { CompletedIdeas } from "./CompletedIdeas";
import { IdeaBar } from "./ConceptBar";
import { ProjectIdeas } from "./ProjectIdeas";
import { ProjectsEditor } from "./ProjectsEditor";
import { Shelf, type ShelfItem } from "./Shelf";

interface ProjectsPanelProps {
  projects: Project[];
  adding: boolean;
  onAdding: (adding: boolean) => void;
}

const Note = ({ text }: { text: string }) => <span className="-mt-1.5 text-[13px] text-muted">{text}</span>;

/** Un proyecto en la lista: cuántas ideas faltan y el avance. */
function projectItem(project: Project): ShelfItem {
  const pending = project.tasks.filter((t) => !t.done).length;
  return {
    id: project.id,
    title: project.name,
    tone: pending > 0 ? "learn" : "neutral",
    badge: pending > 0 ? pending : <Icon name="folder" size={22} />,
    ...(pending > 0 && { hint: plural(pending, "{count} idea to do", "{count} ideas to do") }),
    bar: project.tasks.length > 0 ? <IdeaBar tasks={project.tasks} /> : <Note text={t("No ideas yet")} />,
    content: <ProjectIdeas key={project.id} project={project} />,
  };
}

function completedItem(days: CompletedDay[]): ShelfItem {
  const total = days.reduce((sum, day) => sum + day.ideas.length, 0);
  return {
    id: "completed",
    title: t("Completed"),
    tone: "ok",
    badge: <Icon name="check" size={22} strokeWidth={3} />,
    hint: String(total),
    bar: <Note text={`${total} ${total === 1 ? t("idea") : t("ideas")}`} />,
    content: <CompletedIdeas days={days} />,
  };
}

/** Tus proyectos con sus ideas, lo ya completado, y la ventana para sumar uno. Lo usan Proyectos y la guía de primer uso. */
export function ProjectsPanel({ projects, adding, onAdding }: ProjectsPanelProps) {
  const actions = useLearningActions();
  const [open, setOpen] = useState<string | null>(null);
  const completed = completedIdeas(projects, useToday());
  const [editing, setEditing] = useState(false);
  if (editing && projects.length > 0) return <ProjectsEditor projects={projects} onDone={() => setEditing(false)} />;
  return (
    <>
      {projects.length === 0 ? (
        <section className="flex min-h-48 flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed border-line p-6 text-center">
          <Icon name="folder" size={32} className="text-muted" />
          <p className="font-display text-xl font-bold">{t("What are you working on?")}</p>
          <Button variant="primary" size="lg" onClick={() => onAdding(true)}>
            {t("Add a project")}
          </Button>
        </section>
      ) : (
        <Shelf
          label={t("Projects")}
          open={open}
          onOpen={setOpen}
          items={[...projects.map(projectItem), ...(completed.length > 0 ? [completedItem(completed)] : [])]}
          footer={
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="flex min-h-11 cursor-pointer items-center gap-2 self-start px-3 text-sm font-semibold text-muted hover:text-ink"
            >
              <Icon name="edit" size={16} />
              {t("Edit projects")}
            </button>
          }
        />
      )}
      <Sheet open={adding} onClose={() => onAdding(false)} title={t("New project")}>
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
      <TextField label={t("Name")} placeholder={t("e.g. my first app")} autoFocus value={name} onChange={(e) => setName(e.target.value)} />
      <Button type="submit" variant="primary" size="lg" disabled={!name.trim()}>
        {t("Add")}
      </Button>
    </form>
  );
}
