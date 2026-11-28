"use client";

import { cn } from "@/shared/lib/cn";
import { Icon, Sheet } from "@/shared/ui";
import type { MealDef, MealOption } from "../domain/meals";

interface MealSheetProps {
  def: MealDef | null;
  options: MealOption[];
  chosenKey: string | null;
  onChoose: (optionKey: string | null) => void;
  onClose: () => void;
}

/** Panel con todas las opciones de una sola comida. */
export function MealSheet({ def, options, chosenKey, onChoose, onClose }: MealSheetProps) {
  return (
    <Sheet open={def !== null} onClose={onClose} title={def?.name ?? ""}>
      {def && (
        <div className="-mx-1 flex max-h-[70dvh] flex-col gap-2 overflow-y-auto px-1 pb-1">
          <p className="text-[13px] text-muted">
            {def.tip} Meta: ~{def.target} g de proteína.
          </p>
          {options.length === 0 && <p className="py-2 text-sm text-muted">Ocultaste todas las opciones de esta comida desde Ajustes.</p>}
          {options.map((option) => {
            const active = option.key === chosenKey;
            return (
              <button
                key={option.key}
                type="button"
                aria-pressed={active}
                onClick={() => onChoose(active ? null : option.key)}
                className={cn(
                  "flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-left",
                  active ? "border-ok bg-ok-soft" : "border-line-soft bg-bg",
                )}
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[15px] font-semibold">{option.name}</span>
                  <span className={cn("text-[13px]", active ? "text-ok-ink" : "text-muted")}>{option.why}</span>
                </span>
                <span className="flex flex-none items-center gap-2">
                  <span className="text-sm font-semibold">{option.protein} g</span>
                  <span
                    aria-hidden="true"
                    className={cn("flex size-6 items-center justify-center rounded-full border-2", active ? "border-ok bg-ok text-white" : "border-line")}
                  >
                    {active && <Icon name="check" size={14} strokeWidth={3} />}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </Sheet>
  );
}
