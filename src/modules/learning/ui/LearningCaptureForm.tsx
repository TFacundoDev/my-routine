"use client";

import { useEffect, useRef, useState } from "react";
import { useKeptText } from "@/shared/hooks/use-kept-text";
import { t } from "@/shared/i18n";
import { newId } from "@/shared/lib/id";
import { whenSaved } from "@/shared/query/when-saved";
import { HeroInput, JustAdded, PillPicker, SheetActions, type PillChoice } from "@/shared/ui";
import { useLearning, useLearningActions } from "../application/use-learning";
import type { LearningKind } from "../domain/capture";
import { CategoryPicker } from "./CategoryPicker";

interface LearningCaptureFormProps {
  kind: LearningKind;
  /** La categoría que estabas viendo: un tema nuevo va ahí, salvo que elijas otra. */
  defaultCategoryId?: string | null;
}

const FIELDS: Record<LearningKind, { label: string; placeholder: string }> = {
  concept: { label: t("Concept"), placeholder: t("e.g. volumes, hooks, indexes…") },
  topic: { label: t("Topic"), placeholder: t("e.g. Docker, React, SQL…") },
  category: { label: t("Category name"), placeholder: t("e.g. Backend, Frontend, Databases") },
  idea: { label: t("Idea"), placeholder: t("e.g. add dark mode") },
};

/**
 * Anotar algo para aprender o una idea, uno atrás del otro: al agregar, la ventana queda abierta y lista para el próximo.
 * Se escribe, se elige dónde va y listo. Lo usan el "+" de Hoy y el de Aprendizaje, que muestran arriba qué se agrega.
 */
export function LearningCaptureForm({ kind, defaultCategoryId = null }: LearningCaptureFormProps) {
  const { data } = useLearning();
  const actions = useLearningActions();
  const field = useRef<HTMLTextAreaElement>(null);
  // Uno solo para todo: si lo escrito era un tema y no un concepto, se cambia arriba y sigue ahí.
  const [text, setText] = useKeptText("new-learning");
  const [keptTopic, setKeptTopic] = useKeptText("add-to-topic");
  const [topicId, setTopicId] = useState<string | null>(null);
  const [projectId, setProjectId] = useKeptText("add-to-project");
  const [newProject, setNewProject] = useState<string | null>(null);
  const [category, setCategory] = useState<PillChoice>({ id: defaultCategoryId });
  const [last, setLast] = useState<{ text: string; undo: () => void } | null>(null);
  // Al cambiar qué se agrega se sigue escribiendo, sin tener que tocar el campo.
  useEffect(() => field.current?.focus(), [kind]);
  if (!data) return null;
  const { topics, categories, projects } = data;
  const value = text.trim();

  // El elegido; si no, el último que usaste, o uno de la categoría que estabas viendo.
  const near = defaultCategoryId === null ? topics : topics.filter((x) => x.categoryId === defaultCategoryId);
  const topic = topics.find((x) => x.id === topicId) ?? near.find((x) => x.id === keptTopic) ?? near[0] ?? topics[0];
  const project = projects.find((x) => x.id === projectId) ?? projects[0];
  const projectName = newProject ?? (projects.length === 0 ? "" : null);
  const valid = value.length > 0 && (kind !== "concept" || topic !== undefined) && (kind !== "idea" || projectName === null || projectName.trim().length > 0);

  const chooseTopic = (id: string) => {
    setTopicId(id);
    setKeptTopic(id);
  };
  const addConcept = async () => {
    if (!topic) return;
    const { id } = await actions.addItem.mutateAsync({ topicId: topic.id, title: value });
    setLast({ text: t("“{value}” added to {name}", { value, name: topic.name }), undo: () => actions.deleteItem.mutate(id) });
  };
  const addTopic = async () => {
    const categoryName = "name" in category ? category.name.trim() : "";
    const categoryId = "id" in category ? category.id : categoryName ? (await actions.addCategory.mutateAsync(categoryName)).id : null;
    setCategory({ id: categoryId });
    const { id } = await actions.addTopic.mutateAsync({ name: value, categoryId });
    // Lo próximo suele ser un concepto de ese tema.
    chooseTopic(id);
    setLast({ text: t("New topic: {value}", { value }), undo: () => actions.deleteTopic.mutate(id) });
  };
  const addCategory = async () => {
    const { id } = await actions.addCategory.mutateAsync(value);
    setCategory({ id });
    setLast({ text: t("New category: {value}", { value }), undo: () => actions.deleteCategory.mutate(id) });
  };
  const addIdea = async () => {
    const target = projectName === null ? project : await actions.addProject.mutateAsync(projectName.trim());
    if (!target) return;
    setProjectId(target.id);
    setNewProject(null);
    const id = newId();
    await actions.updateProjectTasks.mutateAsync({ id: target.id, updater: (tasks) => [...tasks, { id, text: value, done: false }] });
    setLast({
      text: t("Idea added to {name}", { name: target.name }),
      undo: () => actions.updateProjectTasks.mutate({ id: target.id, updater: (tasks) => tasks.filter((task) => task.id !== id) }),
    });
  };
  const add = { concept: addConcept, topic: addTopic, category: addCategory, idea: addIdea }[kind];

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        // Antes de guardar: así el teclado del celular no se cierra entre uno y otro.
        field.current?.focus();
        if (!valid) return;
        setText("");
        whenSaved(add(), () => {});
      }}
    >
      <HeroInput ref={field} tone="learn" autoFocus value={text} onChange={setText} {...FIELDS[kind]} />
      {kind === "concept" && topic && <TopicPicker data={data} value={topic.id} onChange={chooseTopic} />}
      {kind === "topic" && <CategoryPicker categories={categories} value={category} onChange={setCategory} />}
      {kind === "idea" && (
        <PillPicker
          tone="learn"
          label={t("Project")}
          options={projects}
          value={projectName === null ? { id: project?.id ?? null } : { name: projectName }}
          onChange={(choice) => {
            if ("name" in choice) return setNewProject(choice.name);
            setNewProject(null);
            setProjectId(choice.id ?? "");
          }}
          create={{ label: t("New project"), field: t("Project name"), placeholder: t("e.g. my first app") }}
        />
      )}
      <SheetActions saveLabel={t("Add")} disabled={!valid} />
      {last && (
        <JustAdded
          onUndo={() => {
            last.undo();
            setLast(null);
          }}
        >
          {last.text}
        </JustAdded>
      )}
    </form>
  );
}

/** En qué tema va un concepto: primero la categoría y abajo sus temas. */
function TopicPicker({ data, value, onChange }: { data: NonNullable<ReturnType<typeof useLearning>["data"]>; value: string; onChange: (id: string) => void }) {
  const groups = [...data.categories.map(({ id, name }) => ({ id: id as string | null, name })), { id: null, name: t("No category") }].filter((group) =>
    data.topics.some((x) => x.categoryId === group.id),
  );
  const chosen = data.topics.find((x) => x.id === value);
  const inGroup = (id: string | null) => data.topics.filter((x) => x.categoryId === id).sort((a, b) => a.position - b.position);
  const group = groups.find((g) => g.id === chosen?.categoryId) ?? groups[0];
  return (
    <>
      {groups.length > 1 && (
        <PillPicker
          tone="learn"
          soft
          label={t("Category")}
          options={groups}
          value={{ id: group?.id ?? null }}
          onChange={(choice) => {
            const first = "id" in choice ? inGroup(choice.id)[0] : undefined;
            if (first) onChange(first.id);
          }}
        />
      )}
      <PillPicker
        tone="learn"
        label={t("Which topic")}
        options={inGroup(group?.id ?? null)}
        value={{ id: value }}
        onChange={(choice) => "id" in choice && choice.id && onChange(choice.id)}
      />
    </>
  );
}
