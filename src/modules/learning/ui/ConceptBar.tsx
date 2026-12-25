import { cn } from "@/shared/lib/cn";
import { topicProgress, type ItemStatus, type TopicItem } from "../domain/learning";

const COLORS: Record<ItemStatus, string> = { 2: "bg-ok", 1: "bg-learn", 0: "bg-line" };

/** Una celda por concepto: verde aprendido, violeta en curso, gris por aprender. Muestra cuánto sabés sin números. */
export function ConceptBar({ items, className }: { items: TopicItem[]; className?: string }) {
  const { learned, total } = topicProgress(items);
  const sorted = [...items].sort((a, b) => b.status - a.status);
  return (
    <span
      role="img"
      aria-label={total === 0 ? "no concepts" : `${learned} of ${total} learned`}
      className={cn("flex h-2 w-full overflow-hidden rounded-full", total <= 24 && "gap-0.5", className)}
    >
      {total === 0 && <span className="flex-1 bg-line-soft" />}
      {sorted.map((item, i) => (
        <span
          key={item.id}
          className={cn("flex-1 origin-left animate-[grow-x_420ms_cubic-bezier(0.3,1,0.4,1)_backwards] transition-colors duration-300", COLORS[item.status])}
          style={{ animationDelay: `${Math.min(i * 40, 400)}ms` }}
        />
      ))}
    </span>
  );
}
