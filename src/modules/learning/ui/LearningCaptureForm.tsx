"use client";

import { useState } from "react";
import { newId } from "@/shared/lib/id";
import { Button, ChipGroup, Icon, TextField, useToast } from "@/shared/ui";
import { useLearning, useLearningActions } from "../application/use-learning";

type LearningTarget = "topic" | "concept" | "idea";

/**
 * Anotar algo rápido: un tema nuevo, un concepto dentro de un tema o una idea para un proyecto.
 * Lo usan el "+" de Hoy y el de Aprender.
 */
export function LearningCaptureForm({ onBack, onDone, defaultTarget = "topic" }: { onBack?: () => void; onDone: () => void; defaultTarget?: LearningTarget }) {
  const { data } = useLearning();
  const actions = useLearningActions();
  const toast = useToast();
  const topics = data?.topics ?? [];
  const [text, setText] = useState("");
  const [target, setTarget] = useState<LearningTarget>(defaultTarget);
  const [topicId, setTopicId] = useState("");
  const projects = data?.projects ?? [];
  const [projectId, setProjectId] = useState("");
  const [projectName, setProjectName] = useState("");
  const value = text.trim();
  // Sin temas todavía, solo se puede crear uno nuevo.
  const asConcept = target === "concept" && topics.length > 0;
  const chosenTopic = topics.find((t) => t.id === topicId) ?? topics[0];
  const asIdea = target === "idea";
  const chosenProject = projects.find((p) => p.id === projectId) ?? projects[0];
  const valid = value.length > 0 && (!asConcept || chosenTopic !== undefined) && (!asIdea || chosenProject !== undefined || projectName.trim().length > 0);

  const addIdea = async () => {
    const project = chosenProject ?? (await actions.addProject.mutateAsync(projectName.trim()));
    const id = newId();
    await actions.updateProjectTasks.mutateAsync({ id: project.id, updater: (tasks) => [...tasks, { id, text: value, done: false }] });
    toast.showUndo(`Idea anotada en ${project.name}`, () => actions.updateProjectTasks.mutate({ id: project.id, updater: (tasks) => tasks.filter((t) => t.id !== id) }));
  };

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        if (asIdea) void addIdea();
        else if (asConcept && chosenTopic) {
          void actions.addItem
            .mutateAsync({ topicId: chosenTopic.id, title: value })
            .then((created) => toast.showUndo(`«${value}» anotado en ${chosenTopic.name}`, () => actions.deleteItem.mutate(created.id)));
        } else {
          void actions.addTopic.mutateAsync({ name: value }).then((created) => toast.showUndo(`Nuevo tema: ${value}`, () => actions.deleteTopic.mutate(created.id)));
        }
        onDone();
      }}
    >
      {onBack && (
        <button type="button" onClick={onBack} className="-ml-1 flex min-h-11 cursor-pointer items-center gap-1 self-start text-sm font-semibold text-accent">
          <Icon name="chevronLeft" size={18} />
          Volver
        </button>
      )}
      <ChipGroup
        label="Qué es"
        value={asConcept ? "concept" : asIdea ? "idea" : "topic"}
        onChange={setTarget}
        options={[
          { value: "topic" as const, label: "Tema" },
          ...(topics.length > 0 ? [{ value: "concept" as const, label: "Concepto" }] : []),
          { value: "idea" as const, label: "Idea de proyecto" },
        ]}
      />
      {asIdea &&
        (projects.length === 0 ? (
          <TextField label="Proyecto" placeholder="Ej. mi primera app" value={projectName} onChange={(e) => setProjectName(e.target.value)} />
        ) : (
          <label className="flex flex-col gap-1 text-[13px] font-medium text-muted">
            En qué proyecto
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
        label={asIdea ? "Idea" : asConcept ? "Concepto" : "Tema"}
        placeholder={asIdea ? "Ej. agregar modo oscuro" : asConcept ? "Ej. volúmenes, hooks, índices…" : "Ej. Docker, React, SQL…"}
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {asConcept && (
        <label className="flex flex-col gap-1 text-[13px] font-medium text-muted">
          En qué tema
          <select value={chosenTopic?.id ?? ""} onChange={(e) => setTopicId(e.target.value)} className="h-11 rounded-xl border border-line bg-surface px-3 text-base text-ink">
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <Button type="submit" variant="primary" size="lg" disabled={!valid}>
        Anotar
      </Button>
    </form>
  );
}
