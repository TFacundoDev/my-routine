"use client";

import { useSettings, useUpdateSettings } from "@/modules/settings";
import { cn } from "@/shared/lib/cn";
import { FOODS } from "../domain/meals";

/** Sección de Ajustes: marcar alimentos que no comés para que no aparezcan opciones con ellos. */
export function FoodPreferences() {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  if (!settings) return null;

  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-[13px] text-muted">Tocá los que no comés y dejan de aparecer.</p>
      {FOODS.map((food) => {
        const hidden = settings.hiddenFoods.includes(food.key);
        return (
          <button
            key={food.key}
            type="button"
            aria-pressed={hidden}
            onClick={() =>
              update.mutate((s) => ({
                ...s,
                hiddenFoods: hidden ? s.hiddenFoods.filter((f) => f !== food.key) : [...s.hiddenFoods, food.key],
              }))
            }
            className={cn(
              "flex min-h-11 cursor-pointer items-center justify-between rounded-xl border px-3 text-sm",
              hidden ? "border-danger-ink/30 bg-danger-soft text-danger-ink" : "border-line bg-surface text-ink",
            )}
          >
            <span>{food.label}</span>
            <span className="text-xs font-semibold">{hidden ? "No como" : "Sí"}</span>
          </button>
        );
      })}
    </div>
  );
}
