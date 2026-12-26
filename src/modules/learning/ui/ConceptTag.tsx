import { t } from "@/shared/i18n";
import { formatDayShort } from "@/shared/lib/dates";
import { cn } from "@/shared/lib/cn";
import type { ItemStatus } from "../domain/learning";

/** Etiqueta que dice en qué está un concepto: aprendido, en curso o visto otro día. */
export function ConceptTag({ status, seen }: { status: ItemStatus; seen?: string | undefined }) {
  const label = status === 2 ? t("Learned") : status === 1 ? t("In progress") : seen ? t("Seen {day}", { day: formatDayShort(seen) }) : null;
  if (!label) return null;
  return (
    <span
      className={cn(
        "flex-none rounded-full px-2 py-0.5 text-xs font-semibold",
        status === 2 ? "bg-ok-soft text-ok-ink" : status === 1 ? "bg-learn-soft text-learn-ink" : "bg-line-soft text-muted",
      )}
    >
      {label}
    </span>
  );
}
