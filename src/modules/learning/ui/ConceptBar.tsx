import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { topicProgress, type ItemStatus, type ProjectTask, type TopicItem } from "../domain/learning";

const COLORS: Record<ItemStatus, string> = { 2: "bg-ok", 1: "bg-learn", 0: "bg-line" };

/** Una celda por concepto: verde aprendido, violeta en curso, gris por aprender. Muestra cuánto sabés sin números. */
export function ConceptBar({ items, className }: { items: TopicItem[]; className?: string }) {
  const { learned, total } = topicProgress(items);
  return <Cells cells={items} label={total === 0 ? t("no concepts") : t("{done} of {total} learned", { done: learned, total })} className={className} />;
}

/** Lo mismo para las ideas de un proyecto: verde las hechas, gris las que faltan. */
export function IdeaBar({ tasks }: { tasks: ProjectTask[] }) {
  const done = tasks.filter((task) => task.done).length;
  return <Cells cells={tasks.map((task) => ({ id: task.id, status: task.done ? 2 : 0 }))} label={t("{done} of {total} done", { done, total: tasks.length })} />;
}

function Cells({ cells, label, className }: { cells: Array<{ id: string; status: ItemStatus }>; label: string; className?: string | undefined }) {
  const total = cells.length;
  const sorted = [...cells].sort((a, b) => b.status - a.status);
  return (
    <span
      role="img"
      aria-label={label}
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
