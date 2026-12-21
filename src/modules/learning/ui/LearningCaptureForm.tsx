"use client";

import { useState } from "react";
import { Button, ChipGroup, Icon, TextField, useToast } from "@/shared/ui";
import { useLearning, useLearningActions } from "../application/use-learning";

type LearningTarget = "topic" | "concept";

/**
 * Anotar algo para aprender: un tema nuevo o un concepto dentro de un tema (eligiéndolo de la lista).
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
  const value = text.trim();
  // Sin temas todavía, solo se puede crear uno nuevo.
  const asConcept = target === "concept" && topics.length > 0;
  const chosenTopic = topics.find((t) => t.id === topicId) ?? topics[0];
  const valid = value.length > 0 && (!asConcept || chosenTopic !== undefined);

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        if (asConcept && chosenTopic) {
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
      {topics.length > 0 && (
        <ChipGroup
          label="Qué es"
          value={target}
          onChange={setTarget}
          options={[
            { value: "topic" as const, label: "Tema nuevo" },
            { value: "concept" as const, label: "Dentro de un tema" },
          ]}
        />
      )}
      <TextField
        label={asConcept ? "Concepto" : "Tema"}
        placeholder={asConcept ? "Ej. volúmenes, hooks, índices…" : "Ej. Docker, React, SQL…"}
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
