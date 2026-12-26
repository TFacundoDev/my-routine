"use client";

import { t } from "@/shared/i18n";
import { Button, Icon, useConfirm, useToast } from "@/shared/ui";
import { useLearningActions } from "../application/use-learning";
import type { Project } from "../domain/learning";
import { InlineText } from "./InlineText";

/** Renombrar y borrar proyectos. Va aparte, para que al usarlos no aparezcan botones de más. */
export function ProjectsEditor({ projects, onDone }: { projects: Project[]; onDone: () => void }) {
  const actions = useLearningActions();
  const toast = useToast();
  const confirm = useConfirm();
  const remove = async (project: Project) => {
    const message = project.tasks.length > 0 ? t("Its ideas will be deleted too.") : t("It has no ideas.");
    if (!(await confirm({ title: t("Delete “{name}”?", { name: project.name }), message, confirmLabel: t("Delete") }))) return;
    actions.deleteProject.mutate(project.id);
    toast.showUndo(t("“{name}” deleted", { name: project.name }), () => actions.restore.mutate({ kind: "project", id: project.id }));
  };
  return (
    <div className="flex flex-col gap-3 lg:max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold">{t("Edit projects")}</h2>
        <Button variant="primary" onClick={onDone}>
          {t("Done")}
        </Button>
      </div>
      <ul className="flex flex-col gap-2">
        {projects.map((project) => (
          <li key={project.id} className="flex min-h-12 items-center gap-1 rounded-2xl bg-surface pr-1 pl-4">
            <InlineText value={project.name} label={t("Project name")} onSave={(name) => actions.saveProject.mutate({ ...project, name })} className="text-base font-semibold" />
            <button
              type="button"
              aria-label={t("Delete {name}", { name: project.name })}
              onClick={() => void remove(project)}
              className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-xl text-danger"
            >
              <Icon name="trash" size={18} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
