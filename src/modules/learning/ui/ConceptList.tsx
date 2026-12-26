import { closestCenter, DndContext, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { useToast } from "@/shared/ui";
import { useLearningActions } from "../application/use-learning";
import { nextStatus, reorder, type TopicItem } from "../domain/learning";
import { DragHandle, type Handle } from "./DragHandle";
import { InlineText } from "./InlineText";
import { StatusDot } from "./StatusDot";
import { useDragSensors } from "./topics-board";

/** Conceptos de un tema, ordenables arrastrando (tablero propio, independiente del de los temas). */
export function ConceptList({ items }: { items: TopicItem[] }) {
  const actions = useLearningActions();
  const sensors = useDragSensors();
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
      <ConceptRow item={item} handle={{ attach: setActivatorNodeRef, props: { ...attributes, ...listeners }, label: t("Move {title}", { title: item.title }) }} />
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
        label={t("Concept")}
        onSave={(title) => actions.saveItem.mutate({ ...item, title })}
        onDelete={() => {
          actions.deleteItem.mutate(item.id);
          toast.showUndo(t("“{title}” deleted", { title: item.title }), () => actions.restore.mutate({ kind: "item", id: item.id }));
        }}
        className={cn("text-[15px]", item.status === 2 && "text-muted", item.status === 1 && "font-semibold")}
      />
      {handle && <DragHandle {...handle} />}
    </div>
  );
}
