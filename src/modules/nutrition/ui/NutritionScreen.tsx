"use client";

import { useState } from "react";
import { useSettings } from "@/modules/settings";
import { cn } from "@/shared/lib/cn";
import { minutesOfDay, todayKey } from "@/shared/lib/dates";
import { Icon, PageHeader, ProgressBar, useToast } from "@/shared/ui";
import { useChooseMeal, useMealChoices } from "../application/use-meals";
import { currentMeal, findMeal, findOption, MEALS, proteinForDay, visibleOptions, type Meal } from "../domain/meals";
import { MealSheet } from "./MealSheet";

export function NutritionScreen() {
  const date = todayKey();
  const toast = useToast();
  const { data: choices = [] } = useMealChoices(date);
  const { data: settings } = useSettings();
  const choose = useChooseMeal();
  const nowMeal = currentMeal(minutesOfDay(new Date()));
  const [openMeal, setOpenMeal] = useState<Meal | null>(null);

  const goal = settings?.goals.proteinGrams ?? 140;
  const protein = proteinForDay(choices);
  const hidden = settings?.hiddenFoods ?? [];
  const chosenKeyFor = (meal: Meal) => choices.find((c) => c.meal === meal)?.optionKey ?? null;
  const openDef = openMeal ? findMeal(openMeal) : null;

  return (
    <div className="flex flex-col gap-2 pb-28">
      <PageHeader eyebrow="Proteína de hoy" title={`${protein} g`} aside={<span className="pb-2 text-[15px] font-medium text-muted">de {goal} g</span>} />
      <ProgressBar value={protein} max={goal} label="Proteína del día" className="mb-3 h-2" />

      <ul className="flex flex-col gap-2">
        {MEALS.map((def) => {
          const chosen = findOption(chosenKeyFor(def.meal));
          const isNow = def.meal === nowMeal;
          return (
            <li key={def.meal}>
              <button
                type="button"
                onClick={() => setOpenMeal(def.meal)}
                aria-haspopup="dialog"
                className={cn(
                  "flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-2xl border-2 bg-surface px-3.5 py-3 text-left",
                  isNow && !chosen ? "border-accent" : "border-transparent",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn("flex size-9 flex-none items-center justify-center rounded-full", chosen ? "bg-ok text-white" : "bg-bg text-muted")}
                >
                  <Icon name={chosen ? "check" : "food"} size={18} strokeWidth={chosen ? 3 : 2} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex items-center gap-2">
                    <span className="text-base font-semibold">{def.name}</span>
                    {isNow && <span className="text-[11px] font-bold tracking-wider text-accent">AHORA</span>}
                  </span>
                  <span className={cn("truncate text-[13px]", chosen ? "text-ink" : "text-muted")}>
                    {chosen ? chosen.name : `Elegir · meta ~${def.target} g`}
                  </span>
                </span>
                {chosen ? (
                  <span className="text-sm font-semibold">{chosen.protein} g</span>
                ) : (
                  <Icon name="chevronRight" size={18} className="text-muted" />
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <MealSheet
        def={openDef}
        options={openDef ? visibleOptions(openDef, hidden) : []}
        chosenKey={openMeal ? chosenKeyFor(openMeal) : null}
        onClose={() => setOpenMeal(null)}
        onChoose={(optionKey) => {
          if (!openMeal) return;
          const meal = openMeal;
          const previous = chosenKeyFor(meal);
          choose.mutate({ date, meal, optionKey });
          setOpenMeal(null);
          const name = findMeal(meal).name;
          toast.showUndo(optionKey ? `${name}: ${findOption(optionKey)?.name}` : `${name} sin elegir`, () =>
            choose.mutate({ date, meal, optionKey: previous }),
          );
        }}
      />
    </div>
  );
}
