import { t } from "@/shared/i18n";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";

interface MoveDaySheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Los días a los que se puede pasar. `content` es lo que ya tiene: si tiene algo, se intercambian. */
  days: ReadonlyArray<{ value: number; name: string; content: string | null; empty: string }>;
  onMove: (day: number) => void;
}

/** Pasar todo lo de un día a otro, de un toque. Nada se pisa: si el otro día tenía algo, cambian de lugar. */
export function MoveDaySheet({ open, onClose, title, days, onMove }: MoveDaySheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <ul className="flex flex-col gap-2">
        {days.map((day) => (
          <li key={day.value}>
            <button
              type="button"
              onClick={() => {
                onMove(day.value);
                onClose();
              }}
              className="flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-2xl bg-bg px-4 py-2.5 text-left transition-transform active:scale-[0.98]"
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-display text-lg font-bold">{day.name}</span>
                <span className="truncate text-sm text-muted">{day.content ?? day.empty}</span>
              </span>
              {day.content !== null && (
                <span className="flex flex-none items-center gap-1.5 text-[13px] font-semibold text-muted">
                  <Icon name="swap" size={18} />
                  {t("They swap")}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}
