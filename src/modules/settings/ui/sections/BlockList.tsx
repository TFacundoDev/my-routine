"use client";

import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { rectSwappingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState } from "react";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { newId } from "@/shared/lib/id";
import { DashedButton, Icon, TONES, useToast } from "@/shared/ui";
import { nextBlockTime, resolveEnds, sortBlocks, swapBlockTimes, type Block } from "../../domain/settings";
import { blockLook } from "../block-look";
import { BlockSheet } from "./BlockSheet";

/**
 * Los bloques de un día, ordenados por hora. Tocar uno lo edita. Las horas quedan fijas en su columna:
 * al arrastrar una actividad sobre otra, se mueven solo las actividades.
 */
export function BlockList({ blocks, onChange }: { blocks: Block[]; onChange: (next: Block[]) => void }) {
  const toast = useToast();
  const sorted = sortBlocks(blocks);
  const ends = resolveEnds(sorted);
  const [editing, setEditing] = useState<Block | null>(null);
  const index = editing ? sorted.findIndex((b) => b.id === editing.id) : -1;
  const isNew = editing !== null && index === -1;
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const write = (next: Block[]) => {
    onChange(sortBlocks(next));
    setEditing(null);
  };

  // Cambiar de lugar dos actividades = intercambiar sus horas: cada hora queda en su fila.
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) onChange(swapBlockTimes(sorted, String(active.id), String(over.id)));
  };

  return (
    <div className="flex flex-col gap-2">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={sorted.map((b) => b.id)} strategy={rectSwappingStrategy}>
          {sorted.map((b, i) => (
            <div key={`slot-${i}`} className="grid grid-cols-[46px_minmax(0,1fr)] items-center gap-2">
              <span className="flex flex-col text-right text-sm leading-tight font-semibold tabular-nums">
                {b.time}
                <span className="text-[13px] font-normal text-muted">{ends[i]}</span>
              </span>
              <BlockCard block={b} onEdit={() => setEditing(b)} />
            </div>
          ))}
        </SortableContext>
      </DndContext>
      <DashedButton tone="accent" onClick={() => setEditing({ id: newId(), time: nextBlockTime(sorted), title: "", kind: "generic" })}>
        {t("Add a block")}
      </DashedButton>
      <BlockSheet
        block={editing}
        isNew={isNew}
        autoEnd={ends[index] ?? null}
        onClose={() => setEditing(null)}
        onSave={(next) => write(isNew ? [...sorted, next] : sorted.map((b) => (b.id === next.id ? next : b)))}
        onRemove={(block) => {
          write(sorted.filter((b) => b.id !== block.id));
          toast.showUndo(t("“{title}” removed", { title: block.title }), () => onChange(sorted));
        }}
      />
    </div>
  );
}

/** La parte que se arrastra: la actividad, sin la hora. */
function BlockCard({ block: b, onEdit }: { block: Block; onEdit: () => void }) {
  const { tone, icon } = blockLook(b);
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: b.id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("flex min-w-0 items-center rounded-2xl bg-surface", isDragging && "relative z-10 shadow-lg ring-2 ring-accent")}
    >
      <button type="button" aria-haspopup="dialog" onClick={onEdit} className="flex min-h-14 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-2xl py-2 pl-2.5 text-left">
        <span className={cn("flex size-10 flex-none items-center justify-center rounded-xl", tone === "neutral" ? "border-2 border-line" : TONES[tone].soft)}>
          {icon && <Icon name={icon} size={20} />}
        </span>
        <span className="min-w-0 text-[15px] leading-snug font-semibold break-words">{b.title}</span>
      </button>
      <button
        type="button"
        ref={setActivatorNodeRef}
        aria-label={t("Move {title}", { title: b.title })}
        className="flex h-14 w-11 flex-none cursor-grab touch-none items-center justify-center text-muted active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <Icon name="grip" size={18} strokeWidth={3} />
      </button>
    </div>
  );
}
