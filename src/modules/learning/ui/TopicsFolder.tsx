"use client";

import { DndContext, type DragEndEvent, type DragOverEvent, type DragStartEvent } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useState } from "react";
import { plural, t } from "@/shared/i18n";
import { whenSaved } from "@/shared/query/when-saved";
import { useConfirm, useToast } from "@/shared/ui";
import { useLearningActions } from "../application/use-learning";
import { moveTopic, reorder, topicsIn, type Topic, type TopicCategory, type TopicItem } from "../domain/learning";
import { AddInline } from "./AddInline";
import { CategorySection, SortableCategory } from "./CategorySection";
import { OptionsSheet } from "./OptionsSheet";
import { CAT, categoryOf, collision, TOPIC, useDragSensors, ZONE } from "./topics-board";

interface TopicsFolderProps {
  topics: Topic[];
  items: TopicItem[];
  categories: TopicCategory[];
}

/**
 * Modo edición de Temas: agrupados por categoría (los sin categoría al final). Cada tema se despliega con sus conceptos,
 * que se agregan, editan, borran y ordenan ahí mismo. Categorías y temas se ordenan arrastrando
 * desde su manija, y un tema se puede soltar en otra categoría.
 */
export function TopicsFolder({ topics, items, categories }: TopicsFolderProps) {
  const actions = useLearningActions();
  const confirm = useConfirm();
  const toast = useToast();
  const [openTopic, setOpenTopic] = useState<string | null>(null);
  const [menuFor, setMenuFor] = useState<TopicCategory | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  // Mientras se arrastra un tema entre categorías, se muestra cómo quedaría (todavía sin guardar).
  const [preview, setPreview] = useState<Topic[] | null>(null);
  // Categorías abiertas (ids; "none" = Sin categoría). Por defecto, todas plegadas.
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const toggleExpanded = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const shown = preview ?? topics;
  const sensors = useDragSensors();

  const onDragStart = ({ active }: DragStartEvent) => {
    if (String(active.id).startsWith(TOPIC)) setPreview(topics);
  };

  // Un tema que pasa por encima de otra categoría se muda ahí en la vista previa.
  const onDragOver = ({ active, over }: DragOverEvent) => {
    if (!over || !preview || !String(active.id).startsWith(TOPIC)) return;
    const id = String(active.id).slice(TOPIC.length);
    const overId = String(over.id);
    const target = overId.startsWith(ZONE) ? categoryOf(overId.slice(ZONE.length)) : (preview.find((t) => `${TOPIC}${t.id}` === overId)?.categoryId ?? null);
    const current = preview.find((t) => t.id === id);
    if (!current || current.categoryId === target) return;
    const index = overId.startsWith(ZONE) ? Number.MAX_SAFE_INTEGER : topicsIn(preview, target).findIndex((t) => `${TOPIC}${t.id}` === overId);
    const moved = moveTopic(preview, id, target, index);
    setPreview(preview.map((t) => moved.find((m) => m.id === t.id) ?? t));
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    const activeId = String(active.id);
    const draft = preview;
    setPreview(null);
    if (!over) return;
    const overId = String(over.id);

    if (activeId.startsWith(CAT)) {
      const changed = reorder(categories, activeId.slice(CAT.length), overId.slice(CAT.length));
      if (changed.length) actions.saveCategories.mutate(changed);
      return;
    }
    if (!draft) return;
    const id = activeId.slice(TOPIC.length);
    const target = draft.find((t) => t.id === id)?.categoryId ?? null;
    const list = topicsIn(draft, target);
    const index = overId.startsWith(TOPIC) ? list.findIndex((t) => `${TOPIC}${t.id}` === overId) : list.length;
    const changed = moveTopic(topics, id, target, index);
    if (changed.length) actions.saveTopics.mutate(changed);
  };

  const deleteCategory = async (category: TopicCategory) => {
    const count = topicsIn(topics, category.id).length;
    const ok = await confirm({
      title: t("Delete the category “{name}”?", { name: category.name }),
      message: count > 0 ? plural(count, "Its topic moves to No category.", "Its {count} topics move to No category.") : t("It has no topics."),
      confirmLabel: t("Delete"),
    });
    if (!ok) return;
    whenSaved(actions.deleteCategory.mutateAsync(category.id), (moved) =>
      toast.showUndo(t("Category “{name}” deleted", { name: category.name }), () => {
        actions.restore.mutate({ kind: "category", id: category.id });
        actions.saveTopics.mutate(topics.filter((t) => moved.includes(t.id)));
      }),
    );
  };

  const loose = topicsIn(shown, null);
  const sectionProps = { allTopics: shown, items, categories, openTopic, setOpenTopic, expanded, onToggleExpanded: toggleExpanded, renaming, onRenamed: () => setRenaming(null) };

  return (
    <div className="flex flex-col gap-3">
      <DndContext sensors={sensors} collisionDetection={collision} onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd} onDragCancel={() => setPreview(null)}>
        <SortableContext items={categories.map((c) => `${CAT}${c.id}`)} strategy={verticalListSortingStrategy}>
          {categories.map((category) => (
            <SortableCategory key={category.id} category={category}>
              {(handle) => (
                <CategorySection
                  {...sectionProps}
                  handle={handle}
                  name={category.name}
                  onRename={(name) => actions.saveCategory.mutate({ ...category, name })}
                  onMenu={() => setMenuFor(category)}
                  categoryId={category.id}
                  topics={topicsIn(shown, category.id)}
                />
              )}
            </SortableCategory>
          ))}
        </SortableContext>
        {/* Mientras se arrastra un tema, "Sin categoría" aparece aunque esté vacía, para poder soltarlo ahí. */}
        {(loose.length > 0 || categories.length === 0 || preview !== null) && (
          <CategorySection {...sectionProps} name={categories.length === 0 ? t("My topics") : t("No category")} categoryId={null} topics={loose} />
        )}
      </DndContext>
      <AddInline
        label={t("New category")}
        placeholder={t("e.g. Backend, Frontend, Databases")}
        onAdd={(name) => actions.addCategory.mutate(name, { onSuccess: (c) => toggleExpanded(c.id) })}
      />

      <OptionsSheet
        title={menuFor?.name ?? ""}
        open={menuFor !== null}
        onClose={() => setMenuFor(null)}
        options={
          menuFor
            ? [
                { label: t("Rename"), onSelect: () => setRenaming(menuFor.id) },
                { label: t("Delete category"), hint: t("Its topics move to No category."), danger: true, onSelect: () => void deleteCategory(menuFor) },
              ]
            : []
        }
      />
    </div>
  );
}
