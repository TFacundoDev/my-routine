import { useDroppable } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { ReactNode } from "react";
import { plural, t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";
import { useLearningActions } from "../application/use-learning";
import type { Topic, TopicCategory, TopicItem } from "../domain/learning";
import { AddInline } from "./AddInline";
import { DragHandle, type Handle } from "./DragHandle";
import { InlineText } from "./InlineText";
import { SortableTopic } from "./SortableTopic";
import { CAT, NONE, TOPIC, ZONE } from "./topics-board";

/** Envuelve una categoría para poder ordenarla arrastrando desde su manija. */
export function SortableCategory({ category, children }: { category: TopicCategory; children: (handle: Handle) => ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: `${CAT}${category.id}` });
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={cn("rounded-xl", isDragging && "relative z-20 bg-surface shadow-lg")}>
      {children({ attach: setActivatorNodeRef, props: { ...attributes, ...listeners }, label: t("Move category {name}", { name: category.name }) })}
    </div>
  );
}

interface CategorySectionProps {
  name: string;
  onRename?: (name: string) => void;
  renaming: string | null;
  onRenamed: () => void;
  handle?: Handle;
  onMenu?: () => void;
  categoryId: string | null;
  topics: Topic[];
  allTopics: Topic[];
  items: TopicItem[];
  categories: TopicCategory[];
  openTopic: string | null;
  setOpenTopic: (id: string | null) => void;
  expanded: ReadonlySet<string>;
  onToggleExpanded: (id: string) => void;
}

/** Una categoría con sus temas: se pliega, se le agregan temas y se puede soltar uno arrastrado. */
export function CategorySection({
  name,
  onRename,
  renaming,
  onRenamed,
  handle,
  onMenu,
  categoryId,
  topics,
  allTopics,
  items,
  categories,
  openTopic,
  setOpenTopic,
  expanded,
  onToggleExpanded,
}: CategorySectionProps) {
  const actions = useLearningActions();
  const key = categoryId ?? NONE;
  // Sin categorías no hay nada que plegar: los temas se ven directo.
  const isCollapsed = categories.length > 0 && !expanded.has(key);
  // Zona para soltar un tema en esta categoría aunque esté vacía o plegada.
  const { setNodeRef, isOver } = useDroppable({ id: `${ZONE}${key}` });

  return (
    <div ref={setNodeRef} className={cn("flex flex-col gap-1 rounded-2xl bg-surface px-2 py-1", isOver && "bg-accent-soft")}>
      <div className="flex items-center gap-0.5">
        {handle && <DragHandle {...handle} className="-ml-1" />}
        {onRename && renaming === categoryId ? (
          <InlineText value={name} label={t("Category name")} startEditing onEditingChange={(e) => !e && onRenamed()} onSave={onRename} />
        ) : (
          <button
            type="button"
            aria-expanded={!isCollapsed}
            disabled={categories.length === 0}
            onClick={() => onToggleExpanded(key)}
            className="flex min-h-13 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg px-1 text-left disabled:cursor-default"
          >
            {categories.length > 0 && <Icon name={isCollapsed ? "chevronRight" : "chevronDown"} size={18} className="flex-none text-muted" />}
            <span className="min-w-0 flex-1 truncate text-[15px] font-bold">{name}</span>
            <span className="flex-none text-[13px] text-muted">{plural(topics.length, "{count} topic", "{count} topics")}</span>
          </button>
        )}
        {onMenu && (
          <button
            type="button"
            aria-label={t("Category options")}
            onClick={onMenu}
            className="flex size-10 flex-none cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-surface-muted"
          >
            <Icon name="more" size={18} />
          </button>
        )}
      </div>
      {!isCollapsed && (
        <SortableContext items={topics.map((t) => `${TOPIC}${t.id}`)} strategy={verticalListSortingStrategy}>
          <ul className={cn("flex min-h-12 flex-col gap-1.5 rounded-xl", topics.length === 0 && "border-2 border-dashed border-line-soft")}>
            {topics.length === 0 && <li className="flex min-h-11 items-center justify-center px-3 text-[13px] text-muted">{t("Drag a topic here or add one")}</li>}
            {topics.map((topic) => (
              <SortableTopic
                key={topic.id}
                topic={topic}
                allTopics={allTopics}
                items={items.filter((i) => i.topicId === topic.id)}
                categories={categories}
                open={openTopic === topic.id}
                onToggle={() => setOpenTopic(openTopic === topic.id ? null : topic.id)}
              />
            ))}
          </ul>
        </SortableContext>
      )}
      {!isCollapsed && <AddInline label={t("Add topic")} placeholder={t("e.g. Docker, React, SQL")} onAdd={(name) => actions.addTopic.mutate({ name, categoryId })} />}
    </div>
  );
}
