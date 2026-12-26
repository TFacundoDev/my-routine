"use client";

import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { useIsDesktop } from "@/shared/hooks/use-media-query";
import { Icon, TONES, type Tone } from "@/shared/ui";

export interface ShelfItem {
  id: string;
  title: string;
  /** Lo que va en el cuadrito: cuántas cosas hay o un ícono. */
  badge: ReactNode;
  /** Color del cuadrito. "neutral" cuando no hay nada pendiente adentro. */
  tone: Tone;
  /** Lo que dice el cuadrito, para lectores de pantalla (ej. "3 ideas to do"). */
  hint?: string;
  /** Avance, debajo del nombre. */
  bar?: ReactNode;
  content: ReactNode;
}

interface ShelfProps {
  label: string;
  items: ShelfItem[];
  /** Cuál está abierto; null: ninguno (en la compu, el primero). */
  open: string | null;
  onOpen: (id: string | null) => void;
  /** Siempre uno debajo del otro, aunque haya lugar (ej. en la guía de primer uso). */
  stacked?: boolean;
  /** Va debajo de la lista. */
  footer?: ReactNode;
}

/**
 * Las carpetas de Aprendizaje (categorías de temas y proyectos). En el celular se despliegan en el lugar, de a una;
 * en la compu quedan a la izquierda y lo de adentro de la elegida se ve al costado, sin dejar huecos.
 */
export function Shelf({ label, items, open, onOpen, stacked = false, footer }: ShelfProps) {
  const isDesktop = useIsDesktop() && !stacked;
  if (!isDesktop) {
    return (
      <div className="flex flex-col gap-2">
        <ul aria-label={label} className="flex flex-col gap-2">
          {items.map((item) => {
            const expanded = open === item.id;
            return (
              <li key={item.id} className="rounded-3xl bg-surface">
                <h2>
                  <button type="button" aria-expanded={expanded} aria-label={nameOf(item)} onClick={() => onOpen(expanded ? null : item.id)} className={ROW}>
                    <Label item={item} />
                    <Icon name={expanded ? "chevronUp" : "chevronDown"} size={20} className="flex-none text-muted" />
                  </button>
                </h2>
                {expanded && <div className="animate-[fade-in_160ms_ease-out] px-3 pb-3">{item.content}</div>}
              </li>
            );
          })}
        </ul>
        {footer}
      </div>
    );
  }

  const selected = items.find((i) => i.id === open) ?? items[0];
  return (
    <div className="grid grid-cols-[320px_minmax(0,1fr)] items-start gap-6">
      <div className="sticky top-6 flex max-h-[calc(100dvh-3rem)] flex-col gap-1 overflow-y-auto">
        <ul aria-label={label} className="flex flex-col gap-1">
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-current={item.id === selected?.id ? "true" : undefined}
                aria-label={nameOf(item)}
                onClick={() => onOpen(item.id)}
                className={cn(ROW, "transition-colors", item.id === selected?.id ? "bg-surface" : "hover:bg-surface/60")}
              >
                <Label item={item} />
              </button>
            </li>
          ))}
        </ul>
        {footer}
      </div>
      {selected && (
        <section key={selected.id} aria-labelledby="shelf-title" className="flex animate-[fade-in_160ms_ease-out] flex-col gap-4 rounded-3xl bg-surface p-5">
          <h2 id="shelf-title" className="font-display text-2xl font-bold break-words">
            {selected.title}
          </h2>
          {selected.content}
        </section>
      )}
    </div>
  );
}

const ROW = "flex min-h-17 w-full cursor-pointer items-center gap-3 rounded-3xl p-3 text-left";
const nameOf = (item: ShelfItem) => (item.hint ? `${item.title} ${item.hint}` : item.title);

function Label({ item }: { item: ShelfItem }) {
  return (
    <>
      <span aria-hidden="true" className={cn("flex size-11 flex-none items-center justify-center rounded-xl font-display text-xl font-bold tabular-nums", TONES[item.tone].soft)}>
        {item.badge}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="truncate text-base font-semibold">{item.title}</span>
        {item.bar}
      </span>
    </>
  );
}
