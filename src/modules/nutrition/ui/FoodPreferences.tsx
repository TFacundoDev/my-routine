"use client";

import { useSettings, useUpdateSettings } from "@/modules/settings";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";
import { FOODS } from "../domain/meals";

/** Sección de Ajustes: los alimentos que comés. Los apagados no aparecen en las opciones de comida. */
export function FoodPreferences() {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  if (!settings) return null;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[15px] text-muted">{t("Tap what you don't eat to turn it off.")}</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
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
                "flex min-h-14 cursor-pointer items-center justify-between gap-2 rounded-2xl px-4 text-left text-[15px] font-semibold transition-[background-color,transform] active:scale-[0.97]",
                eats ? "bg-food-soft text-food-ink" : "bg-surface text-muted line-through",
              )}
            >
              {food.label}
              <span aria-hidden="true" className={cn("flex size-6 flex-none items-center justify-center rounded-full", eats ? "bg-food text-bg" : "border-2 border-line")}>
                {eats && <Icon name="check" size={14} strokeWidth={3} />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
