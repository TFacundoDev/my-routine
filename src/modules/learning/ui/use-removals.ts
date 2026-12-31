"use client";

import { plural, t } from "@/shared/i18n";
import { whenSaved } from "@/shared/query/when-saved";
import { useConfirm, useToast } from "@/shared/ui";
import { useLearningActions } from "../application/use-learning";
import type { Project, Topic, TopicCategory } from "../domain/learning";

/** Borrar un proyecto, un tema o una categoría. Se puede deshacer, y solo pregunta si se pierde algo de adentro. */
export function useRemovals() {
  const actions = useLearningActions();
  const confirm = useConfirm();
  const toast = useToast();
  const agree = (name: string, message: string) => confirm({ title: t("Delete “{name}”?", { name }), message, confirmLabel: t("Delete") });
  const deleted = (name: string, undo: () => void) => toast.showUndo(t("“{name}” deleted", { name }), undo);

  return {
    removeProject: async (project: Project) => {
      if (project.tasks.length > 0 && !(await agree(project.name, t("Its ideas will be deleted too.")))) return;
      actions.deleteProject.mutate(project.id);
      deleted(project.name, () => actions.restore.mutate({ kind: "project", id: project.id }));
    },
    removeTopic: async (topic: Topic, concepts: number) => {
      if (concepts > 0 && !(await agree(topic.name, plural(concepts, "Its concept will be deleted too.", "Its {count} concepts will be deleted too.")))) return;
      actions.deleteTopic.mutate(topic.id);
      deleted(topic.name, () => actions.restore.mutate({ kind: "topic", id: topic.id }));
    },
    /** Los temas no se pierden: pasan a "Sin categoría". */
    removeCategory: (category: TopicCategory, topics: Topic[]) =>
      whenSaved(actions.deleteCategory.mutateAsync(category.id), (moved) =>
        deleted(category.name, () => {
          actions.restore.mutate({ kind: "category", id: category.id });
          actions.saveTopics.mutate(topics.filter((topic) => moved.includes(topic.id)));
        }),
      ),
  };
}
