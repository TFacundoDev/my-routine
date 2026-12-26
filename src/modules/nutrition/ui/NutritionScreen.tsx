"use client";

import { useState } from "react";
import { MEAL_ICONS, blocksForDate, resolveEnds, useSettings } from "@/modules/settings";
import { cn } from "@/shared/lib/cn";
import { minutesOfDay, timeToMinutes, todayKey } from "@/shared/lib/dates";
import { useIsDesktop } from "@/shared/hooks/use-media-query";
import { useNow } from "@/shared/hooks/use-now";
import { t } from "@/shared/i18n";
import { Icon, MasterDetail, MasterItem, PageHeader, TONES } from "@/shared/ui";
import { useMealChoices } from "../application/use-meals";
import { choiceName, choiceProtein, currentMeal, findMeal, mealInSchedule, hasChoice, MEALS, proteinForDay, type Meal, type MealDef } from "../domain/meals";
import { MealOptions, MealPicker } from "./MealPicker";

export function NutritionScreen() {
  const now = useNow();
  const date = todayKey(now);
  const { data: choices = [] } = useMealChoices(date);
  const { data: settings } = useSettings();
  const nowMeal = mealNow(settings ? blocksForDate(date, settings) : [], minutesOfDay(now));
  const [openMeal, setOpenMeal] = useState<Meal | null>(null);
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
  /** Los gramos que sumó; sin elegir, los que convendría sumar. */
  const grams = (def: MealDef) => {
    const chosen = chosenFor(def.meal);
    return (
      <span className={cn("flex-none pr-1 font-display text-lg font-bold tabular-nums", !chosen && "text-muted")}>
        {!chosen && <span className="sr-only">{t("Aim for")} </span>}
        {chosen ? chosen.protein : def.target} g
      </span>
    );
  };
  const nowTag = <span className="rounded-full bg-food px-2 py-0.5 text-xs font-bold text-bg">{t("Now")}</span>;
  const left = Math.max(0, goal - protein);
  const hero = (
    <section aria-label={t("Protein today")} className="flex flex-col gap-4 rounded-3xl bg-food p-5 text-bg">
      <div className="flex items-end justify-between gap-3">
        <p className="flex items-baseline gap-2">
          <span className="font-display text-[52px] leading-none font-bold tabular-nums">{protein}</span>
          <span className="text-lg font-semibold">{t("/ {grams} g protein", { grams: goal })}</span>
        </p>
        <span className="pb-1 text-right text-sm font-semibold whitespace-nowrap">{left > 0 ? t("{grams} g to go", { grams: left }) : t("Goal reached")}</span>
      </div>
      {/* Un tramo por comida, con su dibujo: se ve de dónde salió la proteína. */}
      <div
        role="progressbar"
        aria-label={t("Protein today")}
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={Math.min(protein, goal)}
        className="flex h-9 gap-1 overflow-hidden rounded-xl bg-bg/20"
      >
        {MEALS.map((def) => {
          const grams = chosenFor(def.meal)?.protein ?? 0;
          if (grams === 0) return null;
          return (
            <span
              key={def.meal}
              className="flex h-full origin-left animate-[grow-x_600ms_cubic-bezier(0.3,1,0.4,1)] items-center justify-center overflow-hidden rounded-lg bg-bg text-food transition-[width] duration-500"
              style={{ width: `${(grams / Math.max(goal, protein)) * 100}%` }}
            >
              <Icon name={MEAL_ICONS[def.meal]} size={18} className="flex-none" />
            </span>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="flex flex-col gap-2 pb-28 lg:pb-12">
      <PageHeader title={t("Food")} />
      {isDesktop ? (
        // Compu: la proteína y las comidas a la izquierda; las opciones de la elegida a la derecha, sin ventana.
        <MasterDetail
          listWidth="360px"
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
                    trailing={grams(def)}
                  />
                );
              })}
            </>
          }
        >
          <section aria-labelledby="meal-title" className="flex flex-col gap-1 rounded-3xl bg-surface p-5">
            <h2 id="meal-title" className="font-display text-2xl font-bold">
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
                <li key={def.meal}>
                  <button
                    type="button"
                    onClick={() => setOpenMeal(def.meal)}
                    aria-haspopup="dialog"
                    className={cn(
                      "flex min-h-19 w-full cursor-pointer items-center gap-3 rounded-3xl border-2 bg-surface px-3 py-3 text-left transition-transform active:scale-[0.98]",
                      isNow ? "border-food" : "border-transparent",
                    )}
                  >
                    {mealIcon(def.meal)}
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="flex items-center gap-2 text-base font-semibold">
                        {def.name}
                        {isNow && nowTag}
                      </span>
                      {chosen && <span className="line-clamp-2 text-[13px] leading-snug text-muted">{chosen.name}</span>}
                    </span>
                    {grams(def)}
                  </button>
                </li>
              );
            })}
          </ul>
          <MealPicker date={date} meal={openMeal} onClose={() => setOpenMeal(null)} />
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
