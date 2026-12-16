"use client";

import { useState } from "react";
import { cn } from "@/shared/lib/cn";
import { Button, Disclosure, ProgressBar } from "@/shared/ui";
import { nextStatus, topicProgress, type Topic, type TopicItem } from "../domain/learning";
import { StatusDot } from "./StatusDot";

interface TopicCardProps {
  topic: Topic;
  items: TopicItem[];
  open: boolean;
  onToggle: () => void;
  onSaveItem: (item: TopicItem) => void;
  onSaveNotes: (notes: string) => void;
}

export function TopicCard({ topic, items, open, onToggle, ...actions }: TopicCardProps) {
  const { learned, total } = topicProgress(items);

  return (
    <Disclosure
      open={open}
      onToggle={onToggle}
      header={
        <span className="flex flex-col gap-2">
          <span className="flex justify-between gap-2.5">
            <span className="text-base font-semibold">{topic.name}</span>
            <span className="text-[13px] font-medium text-muted">
              {learned}/{total}
            </span>
          </span>
          <ProgressBar value={learned} max={total} label={`Progreso de ${topic.name}`} />
        </span>
      }
    >
      <TopicBody topic={topic} items={items} {...actions} />
    </Disclosure>
  );
}

type TopicActions = Pick<TopicCardProps, "onSaveItem" | "onSaveNotes">;

/**
 * Contenido de un tema: sus conceptos con su estado y las notas.
 * Crear, corregir o borrar se hace en Ajustes → Aprendizaje.
 * En la compu se muestra en el panel de la derecha con las notas siempre a la vista.
 */
export function TopicBody({
  topic,
  items,
  notesAlwaysOpen = false,
  onSaveItem,
  onSaveNotes,
}: TopicActions & { topic: Topic; items: TopicItem[]; notesAlwaysOpen?: boolean }) {
  const [notesOpen, setNotesOpen] = useState(false);
  const showNotes = notesAlwaysOpen || notesOpen;

  return (
      <div className="flex flex-col">
        {items.length === 0 && <p className="py-2 text-sm text-muted">Todavía no tiene conceptos. Agregalos en Ajustes → Aprendizaje.</p>}
        {items.map((item) => (
          <div key={item.id} className="flex min-h-12 items-center gap-1">
            <StatusDot status={item.status} title={item.title} onCycle={() => onSaveItem({ ...item, status: nextStatus(item.status) })} />
            <span
              className={cn(
                "flex-1 text-[15px]",
                item.status === 2 && "text-muted line-through",
                item.status === 1 && "font-semibold text-accent-ink",
              )}
            >
              {item.title}
            </span>
          </div>
        ))}
        {showNotes && notesAlwaysOpen && <h3 className="mt-5 mb-1.5 text-sm font-semibold">Mis notas del tema</h3>}
        {showNotes && (
          <textarea
            key={topic.id}
            aria-label={`Notas de ${topic.name}`}
            rows={notesAlwaysOpen ? 6 : 4}
            defaultValue={topic.notes}
            placeholder="Lo que entendiste, links, dudas"
            onBlur={(e) => e.target.value !== topic.notes && onSaveNotes(e.target.value)}
            className={cn("rounded-xl border border-line bg-surface px-3 py-2.5 text-sm", notesAlwaysOpen ? "resize-y" : "mt-2 resize-none")}
          />
        )}
        {!notesAlwaysOpen && (
          <Button variant="link" className="self-start pt-1" aria-expanded={notesOpen} onClick={() => setNotesOpen((o) => !o)}>
            {notesOpen ? "Ocultar notas" : "Mis notas del tema"}
          </Button>
        )}
      </div>
  );
}
