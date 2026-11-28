"use client";

import { useState } from "react";
import { useSettings } from "@/modules/settings";
import { minutesOfDay, todayKey } from "@/shared/lib/dates";
import { cn } from "@/shared/lib/cn";
import { Disclosure, PageHeader, ProgressBar } from "@/shared/ui";
import { useChooseMeal, useMealChoices } from "../application/use-meals";
import { currentMeal, findOption, MEALS, proteinForDay, visibleOptions, type Meal } from "../domain/meals";

export function NutritionScreen() {
  const date = todayKey();
  const { data: choices = [] } = useMealChoices(date);
  const { data: settings } = useSettings();
  const choose = useChooseMeal();
  const nowMeal = currentMeal(minutesOfDay(new Date()));
  const [open, setOpen] = useState<Meal | null>(nowMeal);

  const goal = settings?.goals.proteinGrams ?? 140;
  const protein = proteinForDay(choices);
  const hidden = settings?.hiddenFoods ?? [];

  return (
    <div className="flex flex-col gap-2 pb-28">
      <PageHeader eyebrow="Proteína de hoy" title={`${protein} g`} aside={<span className="pb-2 text-[15px] font-medium text-muted">de {goal} g</span>} />
      <ProgressBar value={protein} max={goal} label="Proteína del día" className="mb-2 h-2" />

      {MEALS.map((def) => {
        const chosenKey = choices.find((c) => c.meal === def.meal)?.optionKey ?? null;
        const chosen = findOption(chosenKey);
        return (
          <Disclosure
            key={def.meal}
            open={open === def.meal}
            onToggle={() => setOpen((current) => (current === def.meal ? null : def.meal))}
            header={
              <span className="flex items-center justify-between gap-2.5">
                <span className="flex flex-col gap-0.5">
                  {def.meal === nowMeal && <span className="text-[11px] font-bold tracking-wider text-accent">AHORA</span>}
                  <span className="text-base font-semibold">{def.name}</span>
                </span>
                <span className="text-[13px] font-medium text-muted">{chosen ? `✓ ${chosen.protein} g` : "Elegir"}</span>
              </span>
            }
          >
            <div className="flex flex-col gap-1.5">
              {visibleOptions(def, hidden).map((option) => {
                const active = option.key === chosenKey;
                return (
                  <button
                    key={option.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => choose.mutate({ date, meal: def.meal, optionKey: active ? null : option.key })}
                    className={cn(
                      "flex min-h-12 cursor-pointer flex-col gap-1 rounded-xl border-2 px-3 py-2.5 text-left",
                      active ? "border-ok bg-ok-soft" : "border-transparent bg-bg",
                    )}
                  >
                    <span className="flex w-full justify-between gap-2">
                      <span className="text-sm font-medium">{option.name}</span>
                      <span className="whitespace-nowrap text-sm font-semibold">{option.protein} g</span>
                    </span>
                    {active && <span className="text-xs text-ok-ink">{option.why}</span>}
                  </button>
                );
              })}
            </div>
          </Disclosure>
        );
      })}

      <p className="mt-1 rounded-2xl border border-dashed border-line px-3.5 py-3 text-[13px]">
        Almuerzo y cena: 1 palma de carne + 1 puño de arroz o papa + verdura.
      </p>
    </div>
  );
}
