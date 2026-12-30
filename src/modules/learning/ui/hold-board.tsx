"use client";

import {
  closestCenter,
  DndContext,
  DragOverlay,
  MeasuringStrategy,
  pointerWithin,
  useDndContext,
  useDroppable,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { buzz, useHoldSensors } from "@/shared/ui/SortableList";

/** En el mismo tablero se mueven carpetas y las tarjetas de adentro: el comienzo del id las distingue. */
export const FOLDER = "folder:";
export const CARD = "card:";
const DROP = "drop:";

const idOf = (id: string | number, prefix: string) => (String(id).startsWith(prefix) ? String(id).slice(prefix.length) : null);

/** Una carpeta busca lugar entre las carpetas. Una tarjeta entra en la carpeta que tiene abajo o, si no, se ordena con las demás. */
const collision: CollisionDetection = (args) => {
  const only = (prefix: string) => ({ ...args, droppableContainers: args.droppableContainers.filter((c) => idOf(c.id, prefix) !== null) });
  if (idOf(args.active.id, FOLDER) !== null) return closestCenter(only(FOLDER));
  const inside = pointerWithin(only(DROP));
  return inside.length > 0 ? inside : closestCenter(only(CARD));
};

interface HoldBoardProps {
  onMoveFolder?: ((fromId: string, toId: string) => void) | undefined;
  onMoveCard?: ((fromId: string, toId: string) => void) | undefined;
  onDropCard?: ((cardId: string, folderId: string) => void) | undefined;
  onLiftFolder?: (() => void) | undefined;
  /** La tarjeta que va con el dedo: se dibuja por encima de todo, para poder sacarla de su carpeta. */
  renderCard?: ((id: string) => ReactNode) | undefined;
  children: ReactNode;
}

/** El tablero donde se mueven carpetas y tarjetas manteniéndolas apretadas. */
export function HoldBoard({ onMoveFolder, onMoveCard, onDropCard, onLiftFolder, renderCard, children }: HoldBoardProps) {
  const sensors = useHoldSensors();
  const onDragStart = ({ active }: DragStartEvent) => {
    buzz();
    if (idOf(active.id, FOLDER) !== null) onLiftFolder?.();
  };
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const folder = idOf(active.id, FOLDER);
    if (folder !== null) return onMoveFolder?.(folder, idOf(over.id, FOLDER) ?? folder);
    const card = idOf(active.id, CARD);
    if (card === null) return;
    const target = idOf(over.id, DROP);
    if (target !== null) onDropCard?.(card, target);
    else onMoveCard?.(card, idOf(over.id, CARD) ?? card);
  };
  return (
    // Se mide todo el tiempo: al levantar algo, las carpetas pueden cerrarse o aparecer.
    <DndContext sensors={sensors} collisionDetection={collision} measuring={{ droppable: { strategy: MeasuringStrategy.Always } }} onDragStart={onDragStart} onDragEnd={onDragEnd}>
      {children}
      <LiftedCard render={renderCard} />
    </DndContext>
  );
}

function LiftedCard({ render }: { render: HoldBoardProps["renderCard"] }) {
  const { active, over } = useDndContext();
  const card = active && idOf(active.id, CARD);
  // Sobre una carpeta se achica y se aclara, para que se lea en cuál la estás por soltar.
  const entering = over !== null && idOf(over.id, DROP) !== null;
  return (
    <DragOverlay dropAnimation={null}>
      {card && render ? <div className={cn("h-full transition-[opacity,transform] duration-150", entering && "scale-75 opacity-60")}>{render(card)}</div> : null}
    </DragOverlay>
  );
}

/** ¿Se está arrastrando una tarjeta? */
export function useCardLifted(): boolean {
  const { active } = useDndContext();
  return active !== null && idOf(active.id, CARD) !== null;
}

/** El renglón de una carpeta, como lugar donde soltar una tarjeta. */
export function useFolderDrop(id: string) {
  const { setNodeRef, isOver } = useDroppable({ id: `${DROP}${id}` });
  return { dropRef: setNodeRef, isOver };
}
