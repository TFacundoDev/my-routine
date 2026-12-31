"use client";

import { rectSortingStrategy, SortableContext } from "@dnd-kit/sortable";
import { plural, t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { AddField, useToast } from "@/shared/ui";
import { HOLDABLE, useHoldToMove } from "@/shared/ui/SortableList";
import { useLearningActions } from "../application/use-learning";
import { moveTopic, reorder, topicsIn, type Topic, type TopicCategory, type TopicItem } from "../domain/learning";
import { ConceptBar } from "./ConceptBar";
import { CARD, HoldBoard } from "./hold-board";
import { Shelf, type ShelfItem } from "./Shelf";
import { useRemovals } from "./use-removals";

/** La carpeta de los temas que no tienen categoría. */
const NONE = "none";

interface TopicsMapProps {
  topics: Topic[];
  items: TopicItem[];
  categories: TopicCategory[];
  /** Categoría abierta. */
  open: string | null;
  onOpenCategory: (id: string | null) => void;
  onOpen: (topic: Topic) => void;
}

/**
 * Mapa de lo que sabés: cada categoría se abre con sus temas, y cada tema muestra sus conceptos como celdas.
 * Manteniendo apretado un tema se lo lleva a otra categoría, y las categorías se ordenan igual.
 */
export function TopicsMap({ topics, items, categories, open, onOpenCategory, onOpen }: TopicsMapProps) {
  const actions = useLearningActions();
  const toast = useToast();
  const { removeCategory } = useRemovals();
  const itemsOf = (topic: Topic) => items.filter((i) => i.topicId === topic.id);

  const moveCard = (id: string, overId: string) => {
    const over = topics.find((topic) => topic.id === overId);
    if (!over) return;
    const index = topicsIn(topics, over.categoryId).findIndex((topic) => topic.id === overId);
    const changed = moveTopic(topics, id, over.categoryId, index);
    if (changed.length) actions.saveTopics.mutate(changed);
  };
  const dropCard = (id: string, folder: string) => {
    const topic = topics.find((x) => x.id === id);
    const categoryId = folder === NONE ? null : folder;
    if (!topic || topic.categoryId === categoryId) return;
    const changed = moveTopic(topics, id, categoryId, Number.MAX_SAFE_INTEGER);
    actions.saveTopics.mutate(changed);
    const name = categories.find((c) => c.id === categoryId)?.name ?? t("No category");
    toast.showUndo(t("“{topic}” moved to {name}", { topic: topic.name, name }), () => actions.saveTopics.mutate(topics.filter((x) => changed.some((c) => c.id === x.id))));
  };

  const grid = (list: Topic[], inside: boolean) => (
    <SortableContext items={list.map((topic) => `${CARD}${topic.id}`)} strategy={rectSortingStrategy}>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {list.map((topic, i) => (
          <TopicCard
            key={topic.id}
            topic={topic}
            items={itemsOf(topic)}
            className={inside ? "bg-bg" : "bg-surface"}
            onOpen={() => onOpen(topic)}
            onStep={(by) => {
              const neighbor = list[i + by];
              if (neighbor) moveCard(topic.id, neighbor.id);
            }}
          />
        ))}
      </ul>
    </SortableContext>
  );

  const renderCard = (id: string) => {
    const topic = topics.find((x) => x.id === id);
    return (
      topic && (
        <div className="flex h-full min-h-28 cursor-grabbing flex-col justify-between gap-4 rounded-2xl bg-surface p-3.5 opacity-95 shadow-lg ring-2 ring-learn">
          {cardBody(topic, itemsOf(topic))}
        </div>
      )
    );
  };

  const loose = topicsIn(topics, null);
  const newCategory = (
    <AddField
      tone="learn"
      label={t("New category")}
      addLabel={t("Add the category")}
      placeholder={t("New category")}
      onAdd={(name) => actions.addCategory.mutate(name)}
      keep="category"
      className="bg-surface"
    />
  );
  if (categories.length === 0)
    return (
      <HoldBoard onMoveCard={moveCard} renderCard={renderCard}>
        <div className="flex flex-col gap-2 lg:max-w-3xl">
          {loose.length > 0 && grid(loose, false)}
          {newCategory}
        </div>
      </HoldBoard>
    );

  const folder = (id: string, title: string, own: Topic[]): ShelfItem => ({
    id,
    title,
    tone: own.length > 0 ? "learn" : "neutral",
    badge: own.length,
    hint: plural(own.length, "{count} topic", "{count} topics"),
    bar: <ConceptBar items={own.flatMap(itemsOf)} />,
    content: (
      <div className="flex flex-col gap-2">
        {own.length > 0 && grid(own, true)}
        <NewTopic key={id} categoryId={id === NONE ? null : id} />
      </div>
    ),
    fixed: id === NONE,
  });
  const noCategory = folder(NONE, t("No category"), loose);
  return (
    <Shelf
      label={t("Categories")}
      open={open}
      onOpen={onOpenCategory}
      items={[
        ...categories.map((c) => ({
          ...folder(c.id, c.name, topicsIn(topics, c.id)),
          nameLabel: t("Category name"),
          onRename: (name: string) => actions.saveCategory.mutate({ ...c, name }),
          onDelete: () => removeCategory(c, topics),
        })),
        ...(loose.length > 0 ? [noCategory] : []),
      ]}
      whileLifted={loose.length > 0 ? undefined : noCategory}
      onMove={(from, to) => actions.saveCategories.mutate(reorder(categories, from, to))}
      onMoveCard={moveCard}
      onDropCard={dropCard}
      renderCard={renderCard}
      footer={newCategory}
    />
  );
}

/** Sumar temas a la categoría abierta, uno atrás del otro. */
function NewTopic({ categoryId }: { categoryId: string | null }) {
  const { addTopic } = useLearningActions();
  return (
    <AddField
      tone="learn"
      label={t("New topic")}
      addLabel={t("Add topic")}
      placeholder={t("New topic")}
      onAdd={(name) => addTopic.mutate({ name, categoryId })}
      keep={`topic:${categoryId ?? NONE}`}
    />
  );
}

const cardBody = (topic: Topic, items: TopicItem[]) => (
  <>
    <span className="line-clamp-2 text-base leading-snug font-semibold break-words">{topic.name}</span>
    <ConceptBar items={items} />
  </>
);

interface TopicCardProps {
  topic: Topic;
  items: TopicItem[];
  className: string;
  onOpen: () => void;
  onStep: (by: -1 | 1) => void;
}

function TopicCard({ topic, items, className, onOpen, onStep }: TopicCardProps) {
  const { node, grip, isDragging } = useHoldToMove(`${CARD}${topic.id}`, onStep);
  return (
    <li {...node} className={cn("rounded-2xl", className, isDragging && "opacity-35")}>
      <button
        {...grip}
        type="button"
        aria-haspopup="dialog"
        onClick={onOpen}
        className={cn("flex min-h-28 w-full cursor-pointer flex-col justify-between gap-4 rounded-2xl p-3.5 text-left transition-transform active:scale-[0.97]", HOLDABLE)}
      >
        {cardBody(topic, items)}
      </button>
    </li>
  );
}
