"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState, type ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { Icon, ProgressBar, Sheet, useConfirm, useToast } from "@/shared/ui";
import { useLearningActions } from "../application/use-learning";
import { moveTopic, nextStatus, reorder, topicProgress, topicsIn, type Topic, type TopicCategory, type TopicItem } from "../domain/learning";
import { AddInline } from "./AddInline";
import { ConceptTag } from "./ConceptTag";
import { InlineText } from "./InlineText";
import { OptionsSheet } from "./OptionsSheet";
import { StatusDot } from "./StatusDot";

interface TopicsFolderProps {
  topics: Topic[];
  items: TopicItem[];
  categories: TopicCategory[];
}

/** Ids de arrastre: las categorías y los temas comparten tablero, así se distinguen. */
const CAT = "cat:";
const TOPIC = "topic:";
const ZONE = "zone:";
const NONE = "none";
const categoryOf = (zoneId: string) => (zoneId === NONE ? null : zoneId);

/** Al arrastrar una categoría solo cuentan las categorías; al arrastrar un tema, los temas y las zonas de cada categoría. */
const collision: CollisionDetection = (args) => {
  const isCategory = String(args.active.id).startsWith(CAT);
  const droppableContainers = args.droppableContainers.filter((c) => {
    const id = String(c.id);
    return isCategory ? id.startsWith(CAT) : id.startsWith(TOPIC) || id.startsWith(ZONE);
  });
  return closestCenter({ ...args, droppableContainers });
};

/**
 * Temas agrupados por categoría (los sin categoría al final). Cada tema se despliega con sus conceptos,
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
  // Con el mouse arrastra apenas se mueve; con el dedo, desde la manija (que no hace scroll).
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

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
      title: `¿Borrar la categoría «${category.name}»?`,
      message: count > 0 ? `Sus ${count} ${count === 1 ? "tema queda" : "temas quedan"} en Sin categoría.` : "No tiene temas.",
      confirmLabel: "Borrar",
    });
    if (!ok) return;
    const moved = await actions.deleteCategory.mutateAsync(category.id);
    toast.showUndo(`Categoría «${category.name}» borrada`, () => {
      actions.restore.mutate({ kind: "category", id: category.id });
      actions.saveTopics.mutate(topics.filter((t) => moved.includes(t.id)));
    });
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
          <CategorySection {...sectionProps} name={categories.length === 0 ? "Mis temas" : "Sin categoría"} categoryId={null} topics={loose} />
        )}
      </DndContext>
      <AddInline
        label="Nueva categoría"
        placeholder="Ej. Backend, Frontend, Bases de datos"
        onAdd={(name) => actions.addCategory.mutate(name, { onSuccess: (c) => toggleExpanded(c.id) })}
      />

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

/** Manija para arrastrar: un botón con ⋮⋮ que no hace scroll al tocarlo. */
interface Handle {
  attach: (el: HTMLElement | null) => void;
  props: Record<string, unknown>;
  label: string;
}

function DragHandle({ attach, props, label, className }: Handle & { className?: string }) {
  return (
    <button
      ref={attach}
      type="button"
      aria-label={label}
      {...props}
      className={cn("flex size-10 flex-none cursor-grab touch-none items-center justify-center rounded-lg text-muted active:cursor-grabbing", className)}
    >
      <Icon name="grip" size={18} />
    </button>
  );
}

function SortableCategory({ category, children }: { category: TopicCategory; children: (handle: Handle) => ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: `${CAT}${category.id}` });
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={cn("rounded-xl", isDragging && "relative z-20 bg-surface shadow-lg")}>
      {children({ attach: setActivatorNodeRef, props: { ...attributes, ...listeners }, label: `Mover la categoría ${category.name}` })}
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

function CategorySection({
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
          <InlineText value={name} label="Nombre de la categoría" startEditing onEditingChange={(e) => !e && onRenamed()} onSave={onRename} />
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
            <span className="flex-none text-[13px] text-muted">
              {topics.length} {topics.length === 1 ? "tema" : "temas"}
            </span>
          </button>
        )}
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
      {!isCollapsed && (
        <SortableContext items={topics.map((t) => `${TOPIC}${t.id}`)} strategy={verticalListSortingStrategy}>
          <ul className={cn("flex min-h-12 flex-col gap-1.5 rounded-xl", topics.length === 0 && "border-2 border-dashed border-line-soft")}>
            {topics.length === 0 && <li className="flex min-h-11 items-center justify-center px-3 text-[13px] text-muted">Arrastrá un tema acá o agregá uno</li>}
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
      {!isCollapsed && <AddInline label="Agregar tema" placeholder="Ej. Docker, React, SQL" onAdd={(name) => actions.addTopic.mutate({ name, categoryId })} />}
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
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: `${TOPIC}${topic.id}` });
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

  const saveMove = (categoryId: string | null) => {
    // Al final de la categoría elegida.
    const changed = moveTopic(allTopics, topic.id, categoryId, Number.MAX_SAFE_INTEGER);
    if (changed.length) actions.saveTopics.mutate(changed);
  };

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("rounded-xl border border-line-soft bg-bg", isDragging && "relative z-10 shadow-lg")}
    >
      <div className="flex items-center">
        <DragHandle attach={setActivatorNodeRef} props={{ ...attributes, ...listeners }} label={`Mover ${topic.name}`} className="size-11 rounded-none" />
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
        <div className="flex flex-col pr-1 pb-2 pl-1">
          {items.length === 0 && <p className="px-2 py-1 text-[13px] text-muted">Todavía no tiene conceptos.</p>}
          <ConceptList items={items} />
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
          { label: "Mover a otra categoría", hint: "También podés arrastrarlo desde ⋮⋮.", onSelect: () => setMoving(true) },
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
}

/** Conceptos de un tema, ordenables arrastrando (tablero propio, independiente del de los temas). */
function ConceptList({ items }: { items: TopicItem[] }) {
  const actions = useLearningActions();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const changed = reorder(items, String(active.id), String(over.id));
    if (changed.length) actions.saveItems.mutate(changed);
  };
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        {items.map((item) => (
          <SortableConcept key={item.id} item={item} />
        ))}
      </SortableContext>
    </DndContext>
  );
}

function SortableConcept({ item }: { item: TopicItem }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={cn("rounded-lg", isDragging && "relative z-10 bg-surface shadow-md")}>
      <ConceptRow item={item} handle={{ attach: setActivatorNodeRef, props: { ...attributes, ...listeners }, label: `Mover ${item.title}` }} />
    </div>
  );
}

/** Concepto: el círculo cambia el estado; tocar el texto lo edita (y deja borrarlo). Con manija, se puede ordenar. */
export function ConceptRow({ item, handle }: { item: TopicItem; handle?: Handle }) {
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
        className={cn("text-[15px]", item.status === 2 && "text-muted", item.status === 1 && "font-semibold")}
      />
      <ConceptTag status={item.status} />
      {handle && <DragHandle {...handle} />}
    </div>
  );
}
