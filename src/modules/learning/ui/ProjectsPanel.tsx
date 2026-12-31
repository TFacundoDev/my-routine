"use client";

import { useKeptText } from "@/shared/hooks/use-kept-text";
import { plural, t } from "@/shared/i18n";
import { AddField, Button, Icon, Sheet, TextField } from "@/shared/ui";
import { useLearningActions } from "../application/use-learning";
import { reorder, type Project } from "../domain/learning";
import { IdeaBar } from "./ConceptBar";
import { ProjectIdeas } from "./ProjectIdeas";
import { Shelf, type ShelfItem } from "./Shelf";
import { useRemovals } from "./use-removals";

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

/** Tus proyectos con sus ideas. Abajo de la lista se suman todos los que quieras; el botón "+" abre una ventana para uno. */
export function ProjectsPanel({ projects, adding, onAdding }: ProjectsPanelProps) {
  const actions = useLearningActions();
  const [open, setOpen] = useKeptText("open-project");
  const { removeProject } = useRemovals();
  return (
    <>
      {projects.length === 0 ? (
        <section className="flex min-h-48 flex-col items-center justify-center gap-4 rounded-3xl bg-surface p-6 text-center">
          <Icon name="folder" size={32} className="text-muted" />
          <p className="font-display text-xl font-bold">{t("What are you working on?")}</p>
          <Button variant="primary" size="lg" onClick={() => onAdding(true)}>
            {t("Add a project")}
          </Button>
        </section>
      ) : (
        <Shelf
          label={t("Projects")}
          open={open || null}
          onOpen={(id) => setOpen(id ?? "")}
          onMove={(from, to) => actions.saveProjectOrder.mutate(reorder(projects, from, to))}
          items={projects.map((project) => ({
            ...projectItem(project),
            nameLabel: t("Project name"),
            onRename: (name) => actions.saveProject.mutate({ ...project, name }),
            onDelete: () => void removeProject(project),
          }))}
          footer={
            <AddField
              tone="learn"
              label={t("New project")}
              addLabel={t("Add the project")}
              placeholder={t("New project")}
              onAdd={(name) => actions.addProject.mutate(name)}
              keep="project"
              className="bg-surface"
            />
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
  const [name, setName] = useKeptText("new-project");
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        onAdd(name.trim());
        setName("");
      }}
    >
      <TextField label={t("Name")} placeholder={t("e.g. my first app")} autoFocus value={name} onChange={(e) => setName(e.target.value)} />
      <Button type="submit" variant="primary" size="lg" disabled={!name.trim()}>
        {t("Add")}
      </Button>
    </form>
  );
}
