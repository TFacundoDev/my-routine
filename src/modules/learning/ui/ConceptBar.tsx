import { cn } from "@/shared/lib/cn";
import { topicProgress, type ItemStatus, type TopicItem } from "../domain/learning";

const COLORS: Record<ItemStatus, string> = { 2: "bg-ok", 1: "bg-accent", 0: "bg-line" };

/** Una celda por concepto: verde aprendido, azul en curso, gris por aprender. Muestra cuánto sabés sin números. */
export function ConceptBar({ items, className }: { items: TopicItem[]; className?: string }) {
  const { learned, total } = topicProgress(items);
  const sorted = [...items].sort((a, b) => b.status - a.status);
  return (
    <span
      role="img"
      aria-label={total === 0 ? "sin conceptos" : `${learned} de ${total} aprendidos`}
      className={cn("flex h-2 w-full overflow-hidden rounded-full", total <= 24 && "gap-0.5", className)}
    >
      {total === 0 && <span className="flex-1 bg-line-soft" />}
      {sorted.map((item) => (
        <span key={item.id} className={cn("flex-1", COLORS[item.status])} />
      ))}
    </span>
  );
}
