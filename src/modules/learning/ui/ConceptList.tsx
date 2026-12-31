import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { useToast } from "@/shared/ui";
import { SortableList } from "@/shared/ui/SortableList";
import { useLearningActions } from "../application/use-learning";
import { nextStatus, reorder, type TopicItem } from "../domain/learning";
import { InlineText } from "./InlineText";
import { StatusDot } from "./StatusDot";

/** Conceptos de un tema. Se ordenan arrastrándolos, igual que las ideas. */
export function ConceptList({ items }: { items: TopicItem[] }) {
  const { saveItems } = useLearningActions();
  return (
    <SortableList items={items} onMove={(from, to) => saveItems.mutate(reorder(items, from, to))} className="[&>li]:ring-learn">
      {(item, drag) => (
        <li {...drag} className={cn("bg-surface", drag.className)}>
          <ConceptRow item={item} />
        </li>
      )}
    </SortableList>
  );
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
        label={t("Concept")}
        onSave={(title) => actions.saveItem.mutate({ ...item, title })}
        onDelete={() => {
          actions.deleteItem.mutate(item.id);
          toast.showUndo(t("“{title}” deleted", { title: item.title }), () => actions.restore.mutate({ kind: "item", id: item.id }));
        }}
        className={cn("text-[15px]", item.status === 2 && "text-muted", item.status === 1 && "font-semibold")}
      />
    </div>
  );
}
