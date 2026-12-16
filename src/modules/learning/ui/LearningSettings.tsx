"use client";

import { useState } from "react";
import { AddForm, Disclosure, EditableRow, useConfirm, useToast } from "@/shared/ui";
import { useLearning, useLearningActions } from "../application/use-learning";
import type { Project, Topic, TopicItem } from "../domain/learning";

/**
 * Ajustes → Aprendizaje: crear, corregir y borrar temas, conceptos y proyectos.
 * En Aprender solo se usan (estados, notas y lo de cada día).
 */
export function LearningSettings() {
  const toast = useToast();
  const confirm = useConfirm();
  const { data } = useLearning();
  const actions = useLearningActions();
  const [openTopic, setOpenTopic] = useState<string | null>(null);
  if (!data) return null;
  const { topics, items, projects } = data;

  const removeTopic = async (topic: Topic) => {
    const count = items.filter((i) => i.topicId === topic.id).length;
    const message = count > 0 ? `Se borra junto con sus ${count} ${count === 1 ? "concepto" : "conceptos"}.` : undefined;
    if (!(await confirm({ title: `¿Eliminar el tema «${topic.name}»?`, message }))) return;
    actions.deleteTopic.mutate(topic.id);
    toast.showUndo(`Tema «${topic.name}» eliminado`, () => actions.restore.mutate({ kind: "topic", id: topic.id }));
  };
  const removeItem = async (topic: Topic, item: TopicItem) => {
    if (!(await confirm({ title: `¿Quitar «${item.title}»?`, message: `Se borra del tema ${topic.name}.`, confirmLabel: "Quitar" }))) return;
    actions.deleteItem.mutate(item.id);
    toast.showUndo(`«${item.title}» quitado`, () => actions.restore.mutate({ kind: "item", id: item.id }));
  };
  const removeProject = async (project: Project) => {
    if (!(await confirm({ title: `¿Quitar el proyecto «${project.name}»?`, confirmLabel: "Quitar" }))) return;
    actions.deleteProject.mutate(project.id);
    toast.showUndo(`«${project.name}» quitado`, () => actions.restore.mutate({ kind: "project", id: project.id }));
  };

  return (
    <div className="flex flex-col gap-5">
      <section aria-labelledby="learning-topics" className="flex flex-col gap-2">
        <div className="flex flex-col gap-0.5">
          <h3 id="learning-topics" className="text-[15px] font-semibold">
            Temas
          </h3>
          <p className="text-[13px] text-muted">Tocá un tema para ver y corregir sus conceptos. Tocá un nombre para cambiarlo.</p>
        </div>
        {topics.map((topic) => {
          const topicItems = items.filter((i) => i.topicId === topic.id);
          return (
            <Disclosure
              key={topic.id}
              open={openTopic === topic.id}
              onToggle={() => setOpenTopic((id) => (id === topic.id ? null : topic.id))}
              header={
                <span className="flex items-baseline justify-between gap-2">
                  <span className="text-[15px] font-semibold">{topic.name}</span>
                  <span className="text-[13px] text-muted">
                    {topicItems.length} {topicItems.length === 1 ? "concepto" : "conceptos"}
                  </span>
                </span>
              }
            >
              <div className="flex flex-col gap-2">
                <EditableRow
                  label="Nombre del tema"
                  value={topic.name}
                  onRename={(name) => actions.saveTopic.mutate({ ...topic, name })}
                  onRemove={() => removeTopic(topic)}
                  leading={<span className="text-xs font-semibold text-muted">Tema</span>}
                />
                <span className="pt-1 text-[13px] font-semibold text-muted">Conceptos</span>
                {topicItems.length === 0 && <p className="text-sm text-muted">Todavía no tiene conceptos.</p>}
                {topicItems.map((item) => (
                  <EditableRow
                    key={item.id}
                    label={`Concepto de ${topic.name}`}
                    value={item.title}
                    onRename={(title) => actions.saveItem.mutate({ ...item, title })}
                    onRemove={() => removeItem(topic, item)}
                  />
                ))}
                <AddForm label={`Concepto nuevo para ${topic.name}`} placeholder="Agregar concepto" onAdd={(title) => actions.addItem.mutate({ topicId: topic.id, title })} />
              </div>
            </Disclosure>
          );
        })}
        <AddForm
          label="Tema nuevo"
          placeholder="Tema nuevo, ej. Redis"
          buttonLabel="Crear tema"
          onAdd={(name) => actions.addTopic.mutate(name, { onSuccess: (created) => setOpenTopic(created.id) })}
        />
      </section>

      <section aria-labelledby="learning-projects" className="flex flex-col gap-2">
        <div className="flex flex-col gap-0.5">
          <h3 id="learning-projects" className="text-[15px] font-semibold">
            Proyectos
          </h3>
          <p className="text-[13px] text-muted">Los que vas avanzando. En Aprender y en Hoy marcás en cuál trabajaste cada día.</p>
        </div>
        {projects.map((p) => (
          <EditableRow key={p.id} label="Nombre del proyecto" value={p.name} onRename={(name) => actions.saveProject.mutate({ ...p, name })} onRemove={() => removeProject(p)} />
        ))}
        <AddForm label="Proyecto nuevo" placeholder="Proyecto nuevo, ej. mi primera app" onAdd={(name) => actions.addProject.mutate(name)} />
      </section>
    </div>
  );
}
