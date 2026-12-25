"use client";

import { useState } from "react";
import { blocksForDate, resolveEnds, useSettings } from "@/modules/settings";
import { cn } from "@/shared/lib/cn";
import { minutesOfDay, timeToMinutes, todayKey } from "@/shared/lib/dates";
import { useIsDesktop } from "@/shared/hooks/use-media-query";
import { useNow } from "@/shared/hooks/use-now";
import { Icon, MasterDetail, MasterItem, PageHeader, ProgressBar } from "@/shared/ui";
import { useMealChoices } from "../application/use-meals";
import { choiceName, choiceProtein, currentMeal, findMeal, mealInSchedule, hasChoice, MEALS, proteinForDay, type Meal } from "../domain/meals";
import { MealOptions, MealPicker } from "./MealPicker";

export function NutritionScreen() {
  const now = useNow();
  const date = todayKey(now);
  const { data: choices = [] } = useMealChoices(date);
  const { data: settings } = useSettings();
  const nowMeal = mealNow(settings ? blocksForDate(date, settings) : [], minutesOfDay(now));
  const [openMeal, setOpenMeal] = useState<Meal | null>(null);
  const [adding, setAdding] = useState(false);
  const isDesktop = useIsDesktop();
  // En la compu siempre hay una comida elegida: la que tocaste o la que corresponde ahora.
  const desktopMeal = openMeal ?? nowMeal ?? "breakfast";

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

      {isDesktop ? (
        // Compu: la proteína y las comidas a la izquierda; las opciones de la elegida a la derecha, sin ventana.
        <MasterDetail
          listWidth="320px"
          list={
            <>
              <section className="mb-2 flex flex-col gap-2 rounded-2xl bg-surface p-4" aria-label="Proteína de hoy">
                <span className="text-[13px] font-medium text-muted">Proteína de hoy</span>
                <span className="font-display text-[28px] font-bold leading-none">
                  {protein} g <span className="text-[15px] font-medium text-muted">de {goal} g</span>
                </span>
                <ProgressBar value={protein} max={goal} label="Proteína del día" className="h-2" />
                <span className="text-[13px] text-muted">{protein >= goal ? "Llegaste a la meta de hoy." : `Te faltan ${goal - protein} g para la meta.`}</span>
              </section>
              {MEALS.map((def) => {
                const choice = choices.find((c) => c.meal === def.meal);
                const chosen = hasChoice(choice) && choice ? { name: choiceName(choice), protein: choiceProtein(choice) } : null;
                return (
                  <MasterItem
                    key={def.meal}
                    title={
                      <span className="flex items-center gap-2">
                        {def.name}
                        {def.meal === nowMeal && <span className="text-[11px] font-bold tracking-wider text-accent">AHORA</span>}
                      </span>
                    }
                    subtitle={chosen ? chosen.name : `Elegir · meta ~${def.target} g`}
                    active={def.meal === desktopMeal}
                    onSelect={() => setOpenMeal(def.meal)}
                    leading={
                      <span aria-hidden="true" className={cn("flex size-8 items-center justify-center rounded-full", chosen ? "bg-ok text-white" : "bg-bg text-muted")}>
                        <Icon name={chosen ? "check" : "food"} size={16} strokeWidth={chosen ? 3 : 2} />
                      </span>
                    }
                    trailing={chosen && <span className="text-sm font-semibold">{chosen.protein} g</span>}
                  />
                );
              })}
            </>
          }
        >
          <section aria-labelledby="meal-title" className="flex flex-col gap-3 rounded-2xl bg-surface p-5">
            <h2 id="meal-title" className="font-display text-xl font-bold">
              {findMeal(desktopMeal).name}
            </h2>
            <MealOptions key={desktopMeal} date={date} meal={desktopMeal} onDone={() => undefined} />
          </section>
        </MasterDetail>
      ) : (
      <ul className="flex flex-col gap-2">        {MEALS.map((def) => {
          const choice = choices.find((c) => c.meal === def.meal);
          const chosen = hasChoice(choice) && choice ? { name: choiceName(choice), protein: choiceProtein(choice) } : null;
          const isNow = def.meal === nowMeal;
          return (
            <li key={def.meal} className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setOpenMeal(def.meal)}
                aria-haspopup="dialog"
                className={cn(
                  "flex min-h-16 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-2xl border-2 bg-surface px-3.5 py-3 text-left",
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
              <button
                type="button"
                aria-label={`Agregar una comida a ${def.name}`}
                aria-haspopup="dialog"
                onClick={() => {
                  setAdding(true);
                  setOpenMeal(def.meal);
                }}
                className="flex size-12 flex-none cursor-pointer items-center justify-center rounded-2xl bg-surface text-accent"
              >
                <Icon name="plus" size={20} />
              </button>
            </li>
          );
        })}
      </ul>
      )}

      {!isDesktop && <MealPicker date={date} meal={openMeal} adding={adding} onClose={() => {
        setOpenMeal(null);
        setAdding(false);
      }} />}
    </div>
  );
}

/** La comida de ahora según tu horario; si tu horario no tiene comidas, según la hora típica. */
function mealNow(blocks: ReadonlyArray<{ time: string; end?: string | undefined; meal?: Meal | undefined }>, minute: number): Meal | null {
  const sorted = [...blocks].sort((a, b) => (timeToMinutes(a.time) ?? 0) - (timeToMinutes(b.time) ?? 0));
  const ends = resolveEnds(sorted);
  const timed = sorted.map((b, i) => ({ start: timeToMinutes(b.time) ?? 0, end: timeToMinutes(ends[i] ?? b.time) ?? 0, meal: b.meal }));
  const fromSchedule = mealInSchedule(timed, minute);
  return fromSchedule === undefined ? currentMeal(minute) : fromSchedule;
}
