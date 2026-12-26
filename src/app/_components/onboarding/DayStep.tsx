import { blockLook, padTime, STARTER_BLOCKS, unpadTime } from "@/modules/settings";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { CheckButton, Switch, TONES } from "@/shared/ui";

export interface DayDraft {
  /** La hora de cada bloque ofrecido, esté elegido o no. */
  times: Record<string, string>;
  picked: string[];
  weekendToo: boolean;
}

/** Armar el primer día: cada cosa se prende o se apaga tocándola, y la hora aparece solo en las elegidas. */
export function DayStep({ draft, onChange }: { draft: DayDraft; onChange: (draft: DayDraft) => void }) {
  const toggle = (key: string) => onChange({ ...draft, picked: draft.picked.includes(key) ? draft.picked.filter((k) => k !== key) : [...draft.picked, key] });
  return (
    <div className="flex flex-col gap-4">
      <ul className="grid gap-2 xl:grid-cols-2">
        {STARTER_BLOCKS.map((block) => {
          const { tone, icon } = blockLook(block);
          const picked = draft.picked.includes(block.key);
          return (
            <li key={block.key} className={cn("flex min-h-16 items-center rounded-2xl pr-2 pl-2.5 transition-colors", picked ? TONES[tone].soft : "bg-surface")}>
              <CheckButton checked={picked} tone={tone} icon={icon} label={block.title} onToggle={() => toggle(block.key)} />
              {/* El nombre también prende y apaga: es más grande que la casilla. */}
              <button
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                onClick={() => toggle(block.key)}
                className={cn("min-h-16 min-w-0 flex-1 cursor-pointer px-3 text-left text-[17px] font-semibold", !picked && "text-muted")}
              >
                {block.title}
              </button>
              {picked && (
                <input
                  type="time"
                  required
                  aria-label={t("Time for {name}", { name: block.title })}
                  value={padTime(draft.times[block.key] ?? block.time)}
                  onChange={(e) => e.target.value && onChange({ ...draft, times: { ...draft.times, [block.key]: unpadTime(e.target.value) } })}
                  className="h-11 flex-none animate-[fade-in_160ms_ease-out] rounded-xl bg-bg px-2.5 text-base font-semibold text-ink"
                />
              )}
            </li>
          );
        })}
      </ul>
      <Switch checked={draft.weekendToo} onChange={(weekendToo) => onChange({ ...draft, weekendToo })} label={t("Weekends too")} />
    </div>
  );
}
