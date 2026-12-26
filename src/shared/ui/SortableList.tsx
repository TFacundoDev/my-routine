"use client";

import { closestCenter, DndContext, MouseSensor, TouchSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { HTMLAttributes, KeyboardEvent, ReactNode, Ref, SyntheticEvent } from "react";
import { cn } from "../lib/cn";

/** Lo que cada fila le pasa a su <li> para poder arrastrarse. */
export type DragProps = HTMLAttributes<HTMLLIElement> & { ref: Ref<HTMLLIElement> };

interface SortableListProps<T extends { id: string }> {
  items: T[];
  /** Se soltó `fromId` en el lugar de `toId`. */
  onMove: (fromId: string, toId: string) => void;
  className?: string;
  children: (item: T, drag: DragProps) => ReactNode;
}

/**
 * Lista que se ordena arrastrando la fila entera: con el dedo, manteniéndola apretada (si no, se desliza
 * la pantalla); con el mouse, apenas se mueve. Con el teclado, Alt y las flechas. Soltar no cuenta como tocar.
 * Se importa directo, sin pasar por el índice, para no cargar el arrastre en las pantallas que no lo usan.
 */
export function SortableList<T extends { id: string }>({ items, onMove, className, children }: SortableListProps<T>) {
  const sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 6 } }), useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }));
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) onMove(String(active.id), String(over.id));
  };
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      // Una vibración corta avisa que ya se puede mover (donde el celular lo permite).
      onDragStart={() => navigator.vibrate?.(12)}
      onDragEnd={onDragEnd}
    >
      <SortableContext items={items.map((x) => x.id)} strategy={verticalListSortingStrategy}>
        <ul className={cn("flex flex-col", className)}>
          {items.map((item, i) => (
            <SortableRow
              key={item.id}
              id={item.id}
              onStep={(step) => {
                const neighbor = items[i + step];
                if (neighbor) onMove(item.id, neighbor.id);
              }}
            >
              {(drag) => children(item, drag)}
            </SortableRow>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

/** En el campo donde se edita el texto no se arrastra: ahí se selecciona. */
const isTyping = (e: SyntheticEvent) => e.target instanceof HTMLInputElement;

function SortableRow({ id, onStep, children }: { id: string; onStep: (step: -1 | 1) => void; children: (drag: DragProps) => ReactNode }) {
  const { listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const start = (name: "onMouseDown" | "onTouchStart") => (e: SyntheticEvent) => {
    if (!isTyping(e)) listeners?.[name]?.(e);
  };
  return children({
    ref: setNodeRef,
    style: { transform: CSS.Translate.toString(transform), transition },
    className: cn("select-none [-webkit-touch-callout:none]", isDragging && "relative z-10 cursor-grabbing rounded-2xl opacity-95 shadow-lg ring-2"),
    onMouseDown: start("onMouseDown"),
    onTouchStart: start("onTouchStart"),
    onKeyDown: (e: KeyboardEvent) => {
      if (!e.altKey || isTyping(e) || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
      e.preventDefault();
      onStep(e.key === "ArrowUp" ? -1 : 1);
    },
  });
}
