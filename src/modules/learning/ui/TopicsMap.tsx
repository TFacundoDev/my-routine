"use client";

import { useState } from "react";
import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";
import { topicsIn, type Topic, type TopicCategory, type TopicItem } from "../domain/learning";
import { ConceptBar } from "./ConceptBar";

interface TopicsMapProps {
  topics: Topic[];
  items: TopicItem[];
  categories: TopicCategory[];
  onOpen: (topic: Topic) => void;
}

/** Mapa de lo que sabés: cada categoría se abre con sus temas, y cada tema muestra sus conceptos como celdas. */
export function TopicsMap({ topics, items, categories, onOpen }: TopicsMapProps) {
  // Arrancan todas cerradas.
  const [open, setOpen] = useState<string | null>(null);
  const itemsOf = (topic: Topic) => items.filter((i) => i.topicId === topic.id);
  const grid = (list: Topic[]) => (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {list.map((topic) => (
        <li key={topic.id}>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => onOpen(topic)}
            className={cn("flex min-h-24 w-full cursor-pointer flex-col justify-between gap-4 rounded-2xl p-3.5 text-left", categories.length > 0 ? "bg-bg" : "bg-surface")}
          >
            <span className="line-clamp-2 text-[15px] leading-snug font-semibold break-words">{topic.name}</span>
            <ConceptBar items={itemsOf(topic)} />
          </button>
        </li>
      ))}
    </ul>
  );

  if (categories.length === 0) return grid(topicsIn(topics, null));

  const groups = [...categories.map((c) => ({ id: c.id, name: c.name, topics: topicsIn(topics, c.id) })), { id: "none", name: "Sin categoría", topics: topicsIn(topics, null) }];
  return (
    <div className="flex flex-col gap-2.5">
      {groups
        .filter((g) => g.id !== "none" || g.topics.length > 0)
        .map((group) => {
          const expanded = open === group.id;
          return (
            <section key={group.id} aria-label={group.name} className="rounded-3xl bg-surface">
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? null : group.id)}
                className="flex w-full cursor-pointer flex-col gap-3.5 rounded-3xl p-4 text-left"
              >
                <span className="flex w-full items-center justify-between gap-3">
                  <span className="min-w-0 truncate font-display text-xl font-bold">{group.name}</span>
                  <Icon name={expanded ? "chevronUp" : "chevronDown"} size={20} className="flex-none text-muted" />
                </span>
                <ConceptBar items={group.topics.flatMap(itemsOf)} />
              </button>
              {expanded && (
                <div className="animate-[fade-in_160ms_ease-out] px-3 pb-3">
                  {group.topics.length > 0 ? grid(group.topics) : <p className="px-1 pb-1 text-sm text-muted">Sin temas todavía.</p>}
                </div>
              )}
            </section>
          );
        })}
    </div>
  );
}
