"use client";

import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState, type ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { Icon, ProgressBar, Sheet, useConfirm, useToast } from "@/shared/ui";
import { useLearningActions } from "../application/use-learning";
import { moveTopic, nextStatus, topicProgress, topicsIn, type Topic, type TopicCategory, type TopicItem } from "../domain/learning";
import { AddInline } from "./AddInline";
import { InlineText } from "./InlineText";
import { OptionsSheet } from "./OptionsSheet";
import { StatusDot } from "./StatusDot";

interface TopicsFolderProps {
  topics: Topic[];
  items: TopicItem[];
  categories: TopicCategory[];
}

/**
 * Temas agrupados por categoría (los sin categoría al final). Cada tema se despliega con sus conceptos,
 * que se agregan, editan y borran ahí mismo. Los temas se ordenan arrastrando desde la manija.
 */
export function TopicsFolder({ topics, items, categories }: TopicsFolderProps) {
  const actions = useLearningActions();
  const confirm = useConfirm();
  const toast = useToast();
  const [openTopic, setOpenTopic] = useState<string | null>(null);
  const [menuFor, setMenuFor] = useState<TopicCategory | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const loose = topicsIn(topics, null);

  const deleteCategory = async (category: TopicCategory) => {
    const count = topicsIn(topics, category.id).length;
    const ok = await confirm({
      title: `¿Borrar la categoría «${category.name}»?`,
      message: count > 0 ? `Sus ${count} ${count === 1 ? "tema queda" : "temas quedan"} en Sin categoría.` : "No tiene temas.",
      confirmLabel: "Borrar",
    });
    if (!ok) return;
    const moved = await actions.deleteCategory.mutateAsync(category.id);
    toast.showUndo(`Categoría «${category.name}» borrada`, () => {
      actions.restore.mutate({ kind: "category", id: category.id });
      const back = topics.filter((t) => moved.includes(t.id));
      actions.saveTopics.mutate(back);
    });
  };

  return (
    <div className="flex flex-col gap-3">
      {categories.map((category) => (
        <CategorySection
          key={category.id}
          title={
            <InlineText
              value={category.name}
              label="Nombre de la categoría"
              startEditing={renaming === category.id}
              onEditingChange={(editing) => !editing && setRenaming(null)}
              onSave={(name) => actions.saveCategory.mutate({ ...category, name })}
              className="text-[13px] font-bold tracking-wider text-muted uppercase"
            />
          }
          onMenu={() => setMenuFor(category)}
          categoryId={category.id}
          topics={topicsIn(topics, category.id)}
          allTopics={topics}
          items={items}
          categories={categories}
          openTopic={openTopic}
          setOpenTopic={setOpenTopic}
        />
      ))}
      {(loose.length > 0 || categories.length === 0) && (
        <CategorySection
          title={<span className="py-2 text-[13px] font-bold tracking-wider text-muted uppercase">{categories.length === 0 ? "Mis temas" : "Sin categoría"}</span>}
          categoryId={null}
          topics={loose}
          allTopics={topics}
          items={items}
          categories={categories}
          openTopic={openTopic}
          setOpenTopic={setOpenTopic}
        />
      )}
      <AddInline label="Nueva categoría" placeholder="Ej. Backend, Frontend, Bases de datos" onAdd={(name) => actions.addCategory.mutate(name)} />

      <OptionsSheet
        title={menuFor?.name ?? ""}
        open={menuFor !== null}
        onClose={() => setMenuFor(null)}
        options={
          menuFor
            ? [
                { label: "Cambiar el nombre", onSelect: () => setRenaming(menuFor.id) },
                { label: "Borrar categoría", hint: "Sus temas pasan a Sin categoría.", danger: true, onSelect: () => void deleteCategory(menuFor) },
              ]
            : []
        }
      />
    </div>
  );
}

interface CategorySectionProps {
  title: ReactNode;
  onMenu?: () => void;
  categoryId: string | null;
  topics: Topic[];
  allTopics: Topic[];
  items: TopicItem[];
  categories: TopicCategory[];
  openTopic: string | null;
  setOpenTopic: (id: string | null) => void;
}

function CategorySection({ title, onMenu, categoryId, topics, allTopics, items, categories, openTopic, setOpenTopic }: CategorySectionProps) {
  const actions = useLearningActions();
  // Con el mouse arrastra apenas se mueve; con el dedo, desde la manija (que no hace scroll).
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const index = topics.findIndex((t) => t.id === over.id);
    const changed = moveTopic(allTopics, String(active.id), categoryId, index);
    if (changed.length) actions.saveTopics.mutate(changed);
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1 px-1">
        {title}
        {onMenu && (
          <button
            type="button"
            aria-label="Opciones de la categoría"
            onClick={onMenu}
            className="flex size-10 flex-none cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-surface-muted"
          >
            <Icon name="more" size={18} />
          </button>
        )}
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={topics.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          <ul className="flex flex-col gap-1.5">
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
      </DndContext>
      <AddInline label="Agregar tema" placeholder="Ej. Docker, React, SQL" onAdd={(name) => actions.addTopic.mutate({ name, categoryId })} />
    </div>
  );
}

interface SortableTopicProps {
  topic: Topic;
  allTopics: Topic[];
  items: TopicItem[];
  categories: TopicCategory[];
  open: boolean;
  onToggle: () => void;
}

/** Un tema: manija para arrastrar, nombre con su avance, y al abrirlo sus conceptos. */
function SortableTopic({ topic, allTopics, items, categories, open, onToggle }: SortableTopicProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: topic.id });
  const actions = useLearningActions();
  const confirm = useConfirm();
  const toast = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const [moving, setMoving] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const { learned, total } = topicProgress(items);

  const deleteTopic = async () => {
    const ok = await confirm({
      title: `¿Borrar «${topic.name}»?`,
      message: total > 0 ? `Se borran también sus ${total} ${total === 1 ? "concepto" : "conceptos"}.` : "No tiene conceptos.",
      confirmLabel: "Borrar",
    });
    if (!ok) return;
    actions.deleteTopic.mutate(topic.id);
    toast.showUndo(`«${topic.name}» borrado`, () => actions.restore.mutate({ kind: "topic", id: topic.id }));
  };

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("rounded-xl border border-line-soft bg-bg", isDragging && "relative z-10 shadow-lg")}
    >
      <div className="flex items-center">
        <button
          ref={setActivatorNodeRef}
          type="button"
          aria-label={`Mover ${topic.name}`}
          {...attributes}
          {...listeners}
          className="flex size-11 flex-none cursor-grab touch-none items-center justify-center text-muted active:cursor-grabbing"
        >
          <Icon name="grip" size={18} />
        </button>
        {renaming ? (
          <InlineText
            value={topic.name}
            label="Nombre del tema"
            startEditing
            onEditingChange={(e) => !e && setRenaming(false)}
            onSave={(name) => actions.saveTopic.mutate({ ...topic, name })}
          />
        ) : (
          <button type="button" aria-expanded={open} onClick={onToggle} className="flex min-h-13 min-w-0 flex-1 cursor-pointer flex-col justify-center gap-1.5 py-2 text-left">
            <span className="flex items-baseline justify-between gap-2">
              <span className="truncate text-[15px] font-semibold">{topic.name}</span>
              <span className="flex-none text-[13px] text-muted tabular-nums">
                {learned}/{total}
              </span>
            </span>
            <ProgressBar value={learned} max={total} label={`Avance de ${topic.name}`} className="h-1.5" />
          </button>
        )}
        <button
          type="button"
          aria-label={`Opciones de ${topic.name}`}
          onClick={() => setMenuOpen(true)}
          className="flex size-11 flex-none cursor-pointer items-center justify-center text-muted"
        >
          <Icon name="more" size={18} />
        </button>
      </div>

      {open && (
        <div className="flex flex-col pr-2 pb-2 pl-1">
          {items.length === 0 && <p className="px-2 py-1 text-[13px] text-muted">Todavía no tiene conceptos.</p>}
          {items.map((item) => (
            <ConceptRow key={item.id} item={item} />
          ))}
          <div className="pl-2">
            <AddInline label="Agregar concepto" placeholder="Ej. volúmenes, hooks, índices" onAdd={(title) => actions.addItem.mutate({ topicId: topic.id, title })} />
          </div>
        </div>
      )}

      <OptionsSheet
        title={topic.name}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        options={[
          { label: "Cambiar el nombre", onSelect: () => setRenaming(true) },
          { label: "Mover a otra categoría", onSelect: () => setMoving(true) },
          { label: "Mis notas del tema", hint: topic.notes ? "Tenés notas guardadas." : "Lo que entendiste, links, dudas.", onSelect: () => setNotesOpen(true) },
          { label: "Borrar tema", danger: true, onSelect: () => void deleteTopic() },
        ]}
      />
      <OptionsSheet
        title={`Mover «${topic.name}» a…`}
        open={moving}
        onClose={() => setMoving(false)}
        options={[
          ...categories.filter((c) => c.id !== topic.categoryId).map((c) => ({ label: c.name, onSelect: () => saveMove(c.id) })),
          ...(topic.categoryId !== null ? [{ label: "Sin categoría", onSelect: () => saveMove(null) }] : []),
        ]}
      />
      <Sheet open={notesOpen} onClose={() => setNotesOpen(false)} title={`Notas de ${topic.name}`}>
        <textarea
          aria-label={`Notas de ${topic.name}`}
          rows={8}
          defaultValue={topic.notes}
          placeholder="Lo que entendiste, links, dudas"
          onBlur={(e) => e.target.value !== topic.notes && actions.saveTopic.mutate({ ...topic, notes: e.target.value })}
          className="resize-y rounded-xl border border-line bg-surface px-3 py-2.5 text-[15px]"
        />
        <p className="text-[13px] text-muted">Se guarda solo al salir del campo o cerrar.</p>
      </Sheet>
    </li>
  );

  function saveMove(categoryId: string | null) {
    // Al final de la categoría elegida.
    const changed = moveTopic(allTopics, topic.id, categoryId, Number.MAX_SAFE_INTEGER);
    if (changed.length) actions.saveTopics.mutate(changed);
  }
}

/** Concepto: el círculo cambia el estado; tocar el texto lo edita (y deja borrarlo). */
export function ConceptRow({ item }: { item: TopicItem }) {
  const actions = useLearningActions();
  const toast = useToast();
  return (
    <div className="flex min-h-11 items-center gap-0.5">
      <StatusDot status={item.status} title={item.title} onCycle={() => actions.saveItem.mutate({ ...item, status: nextStatus(item.status) })} />
      <InlineText
        value={item.title}
        label="Concepto"
        onSave={(title) => actions.saveItem.mutate({ ...item, title })}
        onDelete={() => {
          actions.deleteItem.mutate(item.id);
          toast.showUndo(`«${item.title}» borrado`, () => actions.restore.mutate({ kind: "item", id: item.id }));
        }}
        className={cn("text-[15px]", item.status === 2 && "text-muted line-through", item.status === 1 && "font-semibold text-accent-ink")}
      />
    </div>
  );
}
