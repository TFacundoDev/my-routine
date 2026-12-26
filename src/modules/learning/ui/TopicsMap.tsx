"use client";

import { useState } from "react";
import { plural, t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { topicsIn, type Topic, type TopicCategory, type TopicItem } from "../domain/learning";
import { ConceptBar } from "./ConceptBar";
import { Shelf } from "./Shelf";

interface TopicsMapProps {
  topics: Topic[];
  items: TopicItem[];
  categories: TopicCategory[];
  onOpen: (topic: Topic) => void;
}

/** Mapa de lo que sabés: cada categoría se abre con sus temas, y cada tema muestra sus conceptos como celdas. */
export function TopicsMap({ topics, items, categories, onOpen }: TopicsMapProps) {
  const [open, setOpen] = useState<string | null>(null);
  const itemsOf = (topic: Topic) => items.filter((i) => i.topicId === topic.id);
  const grid = (list: Topic[], inside: boolean) => (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {list.map((topic) => (
        <li key={topic.id}>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => onOpen(topic)}
            className={cn(
              "flex min-h-28 w-full cursor-pointer flex-col justify-between gap-4 rounded-2xl p-3.5 text-left transition-transform active:scale-[0.97]",
              inside ? "bg-bg" : "bg-surface",
            )}
          >
            <span className="line-clamp-2 text-base leading-snug font-semibold break-words">{topic.name}</span>
            <ConceptBar items={itemsOf(topic)} />
          </button>
        </li>
      ))}
    </ul>
  );

  const loose = topicsIn(topics, null);
  if (categories.length === 0) return grid(loose, false);

  const groups = [
    ...categories.map((c) => ({ id: c.id, name: c.name, topics: topicsIn(topics, c.id) })),
    ...(loose.length > 0 ? [{ id: "none", name: t("No category"), topics: loose }] : []),
  ];
  return (
    <Shelf
      label={t("Categories")}
      open={open}
      onOpen={setOpen}
      items={groups.map((group) => ({
        id: group.id,
        title: group.name,
        tone: group.topics.length > 0 ? "learn" : "neutral",
        badge: group.topics.length,
        hint: plural(group.topics.length, "{count} topic", "{count} topics"),
        bar: <ConceptBar items={group.topics.flatMap(itemsOf)} />,
        content: group.topics.length > 0 ? grid(group.topics, true) : <p className="px-1 text-sm text-muted">{t("No topics yet.")}</p>,
      }))}
    />
  );
}
