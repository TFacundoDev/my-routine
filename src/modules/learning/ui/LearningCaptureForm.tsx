"use client";

import { useState } from "react";
import { useKeptText } from "@/shared/hooks/use-kept-text";
import { t } from "@/shared/i18n";
import { newId } from "@/shared/lib/id";
import { whenSaved } from "@/shared/query/when-saved";
import { Button, ChipGroup, Icon, TextField, useToast } from "@/shared/ui";
import { useLearning, useLearningActions } from "../application/use-learning";
import { CategoryPicker, type CategoryChoice } from "./CategoryPicker";

type LearningTarget = "category" | "topic" | "concept" | "idea";

interface LearningCaptureFormProps {
  onBack?: () => void;
  onDone: () => void;
  defaultTarget?: LearningTarget;
  /** La categoría que estabas viendo: un tema nuevo va ahí, salvo que elijas otra. */
  defaultCategoryId?: string | null;
}

/**
 * Anotar algo rápido: una categoría, un tema nuevo, un concepto dentro de un tema o una idea para un proyecto.
 * Lo usan el "+" de Hoy y el de Aprender.
 */
export function LearningCaptureForm({ onBack, onDone, defaultTarget = "topic", defaultCategoryId = null }: LearningCaptureFormProps) {
  const { data } = useLearning();
  const actions = useLearningActions();
  const toast = useToast();
  const topics = data?.topics ?? [];
  const categories = data?.categories ?? [];
  const [target, setTarget] = useState<LearningTarget>(defaultTarget);
  const asIdea = target === "idea";
  const [text, setText] = useKeptText(asIdea ? "new-idea" : "new-learning");
  const [topicId, setTopicId] = useState("");
  const projects = data?.projects ?? [];
  const [projectId, setProjectId] = useState("");
  const [projectName, setProjectName] = useState("");
  const [category, setCategory] = useState<CategoryChoice>({ id: defaultCategoryId });
  const value = text.trim();
  // Sin temas todavía, solo se puede crear uno nuevo.
  const asConcept = target === "concept" && topics.length > 0;
  const chosenTopic = topics.find((t) => t.id === topicId) ?? topics[0];
  const asCategory = target === "category";
  const chosenProject = projects.find((p) => p.id === projectId) ?? projects[0];
  const valid = value.length > 0 && (!asConcept || chosenTopic !== undefined) && (!asIdea || chosenProject !== undefined || projectName.trim().length > 0);

  const addIdea = async () => {
    const project = chosenProject ?? (await actions.addProject.mutateAsync(projectName.trim()));
    const id = newId();
    await actions.updateProjectTasks.mutateAsync({ id: project.id, updater: (tasks) => [...tasks, { id, text: value, done: false }] });
    return { project, id };
  };

  const addTopic = async () => {
    const name = "name" in category ? category.name.trim() : "";
    const categoryId = "id" in category ? category.id : name ? (await actions.addCategory.mutateAsync(name)).id : null;
    return actions.addTopic.mutateAsync({ name: value, categoryId });
  };

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        if (asIdea) {
          whenSaved(addIdea(), ({ project, id }) =>
            toast.showUndo(t("Idea added to {name}", { name: project.name }), () =>
              actions.updateProjectTasks.mutate({ id: project.id, updater: (tasks) => tasks.filter((t) => t.id !== id) }),
            ),
          );
        } else if (asCategory) {
          whenSaved(actions.addCategory.mutateAsync(value), (created) => toast.showUndo(t("New category: {value}", { value }), () => actions.deleteCategory.mutate(created.id)));
        } else if (asConcept && chosenTopic) {
          whenSaved(actions.addItem.mutateAsync({ topicId: chosenTopic.id, title: value }), (created) =>
            toast.showUndo(t("“{value}” added to {name}", { value, name: chosenTopic.name }), () => actions.deleteItem.mutate(created.id)),
          );
        } else {
          whenSaved(addTopic(), (created) => toast.showUndo(t("New topic: {value}", { value }), () => actions.deleteTopic.mutate(created.id)));
        }
        setText("");
        onDone();
      }}
    >
      {onBack && (
        <button type="button" onClick={onBack} className="-ml-1 flex min-h-11 cursor-pointer items-center gap-1 self-start text-sm font-semibold text-accent">
          <Icon name="chevronLeft" size={18} />
          {t("Back")}
        </button>
      )}
      {!asIdea && topics.length + categories.length > 0 && (
        <ChipGroup
          label={t("What it is")}
          value={asCategory ? "category" : asConcept ? "concept" : "topic"}
          onChange={setTarget}
          options={[
            { value: "category" as const, label: t("Category") },
            { value: "topic" as const, label: t("Topic") },
            ...(topics.length > 0 ? [{ value: "concept" as const, label: t("Concept") }] : []),
          ]}
        />
      )}
      {asIdea &&
        (projects.length === 0 ? (
          <TextField label={t("Project")} placeholder={t("e.g. my first app")} value={projectName} onChange={(e) => setProjectName(e.target.value)} />
        ) : (
          <label className="flex flex-col gap-1 text-[13px] font-medium text-muted">
            {t("Which project")}
            <select
              value={chosenProject?.id ?? ""}
              onChange={(e) => setProjectId(e.target.value)}
              className="h-11 rounded-xl border border-line bg-surface px-3 text-base text-ink"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        ))}
      <TextField
        label={asIdea ? t("Idea") : asCategory ? t("Category name") : asConcept ? t("Concept") : t("Topic")}
        placeholder={
          asIdea ? t("e.g. add dark mode") : asCategory ? t("e.g. Backend, Frontend, Databases") : asConcept ? t("e.g. volumes, hooks, indexes…") : t("e.g. Docker, React, SQL…")
        }
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {asConcept && (
        <label className="flex flex-col gap-1 text-[13px] font-medium text-muted">
          {t("Which topic")}
          <select value={chosenTopic?.id ?? ""} onChange={(e) => setTopicId(e.target.value)} className="h-11 rounded-xl border border-line bg-surface px-3 text-base text-ink">
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {!asIdea && !asCategory && !asConcept && <CategoryPicker categories={categories} value={category} onChange={setCategory} />}
      <Button type="submit" variant="primary" size="lg" disabled={!valid}>
        {t("Add")}
      </Button>
    </form>
  );
}
