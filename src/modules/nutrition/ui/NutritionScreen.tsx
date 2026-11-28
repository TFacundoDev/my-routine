"use client";

import { useState } from "react";
import { useSettings } from "@/modules/settings";
import { cn } from "@/shared/lib/cn";
import { minutesOfDay, todayKey } from "@/shared/lib/dates";
import { Icon, PageHeader, ProgressBar } from "@/shared/ui";
import { useMealChoices } from "../application/use-meals";
import { choiceName, choiceProtein, currentMeal, hasChoice, MEALS, proteinForDay, type Meal } from "../domain/meals";
import { MealPicker } from "./MealPicker";

export function NutritionScreen() {
  const date = todayKey();
  const { data: choices = [] } = useMealChoices(date);
  const { data: settings } = useSettings();
  const nowMeal = currentMeal(minutesOfDay(new Date()));
  const [openMeal, setOpenMeal] = useState<Meal | null>(null);

  const goal = settings?.goals.proteinGrams ?? 140;
  const protein = proteinForDay(choices);

  return (
    <div className="flex flex-col gap-2 pb-28 lg:pb-12">
      {/* Celular: la proteína es el título. Compu: título "Comida" y la proteína en un panel al costado. */}
      <div className="lg:hidden">
        <PageHeader eyebrow="Proteína de hoy" title={`${protein} g`} aside={<span className="pb-2 text-[15px] font-medium text-muted">de {goal} g</span>} />
        <ProgressBar value={protein} max={goal} label="Proteína del día" className="mb-3 h-2" />
      </div>
      <div className="hidden lg:block">
        <PageHeader eyebrow="Lo que comiste hoy" title="Comida" />
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-6">
      <aside className="hidden flex-col gap-2 rounded-2xl bg-surface p-4 lg:sticky lg:top-6 lg:order-2 lg:flex" aria-label="Proteína de hoy">
        <span className="text-[13px] font-medium text-muted">Proteína de hoy</span>
        <span className="font-display text-[32px] font-bold leading-none">
          {protein} g <span className="text-[15px] font-medium text-muted">de {goal} g</span>
        </span>
        <ProgressBar value={protein} max={goal} label="Proteína del día" className="h-2" />
        <span className="text-[13px] text-muted">{protein >= goal ? "Llegaste a la meta de hoy." : `Te faltan ${goal - protein} g para la meta.`}</span>
      </aside>

      <ul className="flex flex-col gap-2 lg:order-1">
        {MEALS.map((def) => {
          const choice = choices.find((c) => c.meal === def.meal);
          const chosen = hasChoice(choice) && choice ? { name: choiceName(choice), protein: choiceProtein(choice) } : null;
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
      </div>

      <MealPicker date={date} meal={openMeal} onClose={() => setOpenMeal(null)} />
    </div>
  );
}
