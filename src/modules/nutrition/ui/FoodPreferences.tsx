"use client";

import { useSettings, useUpdateSettings } from "@/modules/settings";
import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";
import { FOODS } from "../domain/meals";

/** Sección de Ajustes: los alimentos que comés. Los desmarcados no aparecen en las opciones de comida. */
export function FoodPreferences() {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  if (!settings) return null;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-[13px] text-muted">Uncheck what you don&apos;t eat.</p>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {FOODS.map((food) => {
          const eats = !settings.hiddenFoods.includes(food.key);
          return (
            <button
              key={food.key}
              type="button"
              role="checkbox"
              aria-checked={eats}
              onClick={() =>
                update.mutate((s) => ({
                  ...s,
                  hiddenFoods: eats ? [...s.hiddenFoods, food.key] : s.hiddenFoods.filter((f) => f !== food.key),
                }))
              }
              className={cn(
                "flex min-h-12 cursor-pointer items-center gap-2.5 rounded-xl border px-3 text-left text-sm transition-colors",
                eats ? "border-line bg-surface text-ink hover:bg-surface-muted" : "border-dashed border-line bg-transparent text-muted line-through",
              )}
            >
              <span aria-hidden="true" className={cn("flex size-5 flex-none items-center justify-center rounded-md border-2", eats ? "border-ok bg-ok text-white" : "border-line")}>
                {eats && <Icon name="check" size={13} strokeWidth={3} />}
              </span>
              {food.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
