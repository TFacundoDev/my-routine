"use client";

import { useState } from "react";
import { blocksForDate, resolveEnds, useSettings } from "@/modules/settings";
import { cn } from "@/shared/lib/cn";
import { minutesOfDay, timeToMinutes, todayKey } from "@/shared/lib/dates";
import { useIsDesktop } from "@/shared/hooks/use-media-query";
import { useNow } from "@/shared/hooks/use-now";
import { Icon, MasterDetail, MasterItem, PageHeader, TONES } from "@/shared/ui";
import { useMealChoices } from "../application/use-meals";
import { choiceName, choiceProtein, currentMeal, findMeal, mealInSchedule, hasChoice, MEALS, proteinForDay, type Meal } from "../domain/meals";
import { MEAL_ICONS } from "./meal-icons";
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

  const chosenFor = (meal: Meal) => {
    const choice = choices.find((c) => c.meal === meal);
    return hasChoice(choice) && choice ? { name: choiceName(choice), protein: choiceProtein(choice) } : null;
  };
  // El dibujo de la comida; con color pleno cuando ya la anotaste.
  const mealIcon = (meal: Meal) => (
    <span
      key={String(chosenFor(meal) !== null)}
      aria-hidden="true"
      className={cn(
        "flex size-11 flex-none items-center justify-center rounded-xl",
        chosenFor(meal) ? cn(TONES.food.solid, "animate-[bounce-in_320ms_ease-out]") : TONES.food.soft,
      )}
    >
      <Icon name={MEAL_ICONS[meal]} size={22} />
    </span>
  );
  const nowTag = <span className="rounded-full bg-food px-2 py-0.5 text-xs font-bold text-bg">Now</span>;
  const hero = (
    <section aria-label="Protein today" className="flex flex-col gap-4 rounded-3xl bg-food p-5 text-bg">
      <p className="flex items-baseline gap-2">
        <span className="font-display text-[52px] leading-none font-bold tabular-nums">{protein}</span>
        <span className="text-lg font-semibold">/ {goal} g protein</span>
      </p>
      <div
        role="progressbar"
        aria-label="Protein today"
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={Math.min(protein, goal)}
        className="h-3 overflow-hidden rounded-full bg-bg/25"
      >
        <div
          className="h-full origin-left animate-[grow-x_600ms_cubic-bezier(0.3,1,0.4,1)] rounded-full bg-bg transition-[width] duration-500"
          style={{ width: `${Math.min(100, (protein / goal) * 100)}%` }}
        />
      </div>
    </section>
  );

  return (
    <div className="flex flex-col gap-2 pb-28 lg:pb-12">
      <PageHeader title="Food" />
      {isDesktop ? (
        // Compu: la proteína y las comidas a la izquierda; las opciones de la elegida a la derecha, sin ventana.
        <MasterDetail
          listWidth="340px"
          list={
            <>
              <div className="mb-2">{hero}</div>
              {MEALS.map((def) => {
                const chosen = chosenFor(def.meal);
                return (
                  <MasterItem
                    key={def.meal}
                    title={
                      <span className="flex items-center gap-2">
                        {def.name}
                        {def.meal === nowMeal && nowTag}
                      </span>
                    }
                    subtitle={chosen?.name}
                    active={def.meal === desktopMeal}
                    onSelect={() => setOpenMeal(def.meal)}
                    leading={mealIcon(def.meal)}
                    trailing={chosen && <span className="text-sm font-semibold">{chosen.protein} g</span>}
                  />
                );
              })}
            </>
          }
        >
          <section aria-labelledby="meal-title" className="flex flex-col gap-3 rounded-3xl bg-surface p-5">
            <h2 id="meal-title" className="font-display text-xl font-bold">
              {findMeal(desktopMeal).name}
            </h2>
            <MealOptions key={desktopMeal} date={date} meal={desktopMeal} onDone={() => undefined} />
          </section>
        </MasterDetail>
      ) : (
        <>
          {hero}
          <ul className="mt-1 flex flex-col gap-2">
            {MEALS.map((def) => {
              const chosen = chosenFor(def.meal);
              const isNow = def.meal === nowMeal && !chosen;
              return (
                <li key={def.meal} className={cn("flex items-center rounded-2xl border-2 bg-surface pr-1.5", isNow ? "border-food" : "border-transparent")}>
                  <button
                    type="button"
                    onClick={() => setOpenMeal(def.meal)}
                    aria-haspopup="dialog"
                    className="flex min-h-16 min-w-0 flex-1 cursor-pointer items-center gap-3 py-2.5 pl-3 text-left transition-transform active:scale-[0.98]"
                  >
                    {mealIcon(def.meal)}
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="flex items-center gap-2 text-base font-semibold">
                        {def.name}
                        {isNow && nowTag}
                      </span>
                      {chosen && <span className="truncate text-[13px] text-muted">{chosen.name}</span>}
                    </span>
                    {chosen && <span className="text-sm font-semibold">{chosen.protein} g</span>}
                  </button>
                  <button
                    type="button"
                    aria-label={`Add a meal to ${def.name}`}
                    aria-haspopup="dialog"
                    onClick={() => {
                      setAdding(true);
                      setOpenMeal(def.meal);
                    }}
                    className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-xl text-food"
                  >
                    <Icon name="plus" size={20} />
                  </button>
                </li>
              );
            })}
          </ul>
          <MealPicker
            date={date}
            meal={openMeal}
            adding={adding}
            onClose={() => {
              setOpenMeal(null);
              setAdding(false);
            }}
          />
        </>
      )}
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
