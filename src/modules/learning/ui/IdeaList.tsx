"use client";

import { closestCenter, DndContext, MouseSensor, TouchSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { HTMLAttributes, KeyboardEvent, ReactNode, Ref, SyntheticEvent } from "react";
import { cn } from "@/shared/lib/cn";
import { useLearningActions } from "../application/use-learning";
import { moveIdea, openIdeas, type Project, type ProjectTask } from "../domain/learning";

/** Lo que cada fila le pasa a su <li> para poder arrastrarse. */
export type DragProps = HTMLAttributes<HTMLLIElement> & { ref: Ref<HTMLLIElement> };

interface IdeaListProps {
  project: Project;
  date: string;
  className?: string;
  children: (task: ProjectTask, drag: DragProps) => ReactNode;
}

/**
 * Las ideas de un proyecto a la vista, que se ordenan arrastrando la fila entera: con el dedo, manteniéndola
 * apretada (si no, se desliza la pantalla); con el mouse, apenas se mueve. Con el teclado, Alt y las flechas.
 */
export function IdeaList({ project, date, className, children }: IdeaListProps) {
  const { updateProjectTasks } = useLearningActions();
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
  );
  const ideas = openIdeas(project, date);
  const move = (fromId: string, toId: string) => updateProjectTasks.mutate({ id: project.id, updater: (tasks) => moveIdea(tasks, fromId, toId) });
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) move(String(active.id), String(over.id));
  };
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      // Una vibración corta avisa que ya se puede mover (donde el celular lo permite).
      onDragStart={() => navigator.vibrate?.(12)}
      onDragEnd={onDragEnd}
    >
      <SortableContext items={ideas.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <ul className={cn("flex flex-col", className)}>
          {ideas.map((task, i) => (
            <SortableIdea
              key={task.id}
              id={task.id}
              onStep={(step) => {
                const neighbor = ideas[i + step];
                if (neighbor) move(task.id, neighbor.id);
              }}
            >
              {(drag) => children(task, drag)}
            </SortableIdea>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

/** En el campo donde se edita el texto no se arrastra: ahí se selecciona. */
const isTyping = (e: SyntheticEvent) => e.target instanceof HTMLInputElement;

function SortableIdea({ id, onStep, children }: { id: string; onStep: (step: -1 | 1) => void; children: (drag: DragProps) => ReactNode }) {
  const { listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const start = (name: "onMouseDown" | "onTouchStart") => (e: SyntheticEvent) => {
    if (!isTyping(e)) listeners?.[name]?.(e);
  };
  const drag: DragProps = {
    ref: setNodeRef,
    style: { transform: CSS.Translate.toString(transform), transition },
    className: cn("select-none [-webkit-touch-callout:none]", isDragging && "relative z-10 cursor-grabbing opacity-95 shadow-lg ring-2 ring-learn"),
    onMouseDown: start("onMouseDown"),
    onTouchStart: start("onTouchStart"),
    onKeyDown: (e: KeyboardEvent) => {
      if (!e.altKey || isTyping(e) || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
      e.preventDefault();
      onStep(e.key === "ArrowUp" ? -1 : 1);
    },
  };
  return children(drag);
}
