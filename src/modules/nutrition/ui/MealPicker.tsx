"use client";

import { useState } from "react";
import { MEAL_ICONS, useSettings } from "@/modules/settings";
import { midSentence, plural, t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { matches } from "@/shared/lib/text";
import { whenSaved } from "@/shared/query/when-saved";
import { Icon, Sheet, useToast } from "@/shared/ui";
import { useChooseMeal, useMealChoices, useOwnMealActions, useOwnMeals } from "../application/use-meals";
import { choiceName, findMeal, hasOwnMeal, visibleDishes, type Meal, type MealChoice, type MealPick, type OwnMeal } from "../domain/meals";
import { amountLabel, proteinOf } from "../domain/amount";
import { DISH_GROUPS } from "../domain/dishes";
import { DishDetail } from "./DishDetail";
import { MealCard } from "./MealCard";
import { MealForm } from "./MealForm";

interface MealPickerProps {
  date: string;
  /** Comida a elegir; null cierra el panel. */
  meal: Meal | null;
  onClose: () => void;
}

const toPick = (choice: MealChoice | undefined): MealPick | null => {
  if (choice?.customName) return { customName: choice.customName, customProtein: choice.customProtein };
  if (choice?.optionKey) return { optionKey: choice.optionKey, amount: choice.amount };
  return null;
};

/** Panel que sube desde abajo (celular) para anotar qué comiste en una comida. */
export function MealPicker({ date, meal, onClose }: MealPickerProps) {
  const def = meal ? findMeal(meal) : null;
  return (
    <Sheet open={def !== null} onClose={onClose} title={def?.name ?? ""} focusField={false}>
      {meal && <MealOptions key={meal} date={date} meal={meal} onDone={onClose} />}
    </Sheet>
  );
}

/**
 * Las opciones de una comida, con su dibujo y su proteína. Tocar una muestra qué lleva y sus variantes; el círculo la elige
 * directo. La última tarjeta sirve para anotar otra cosa. Se usa en Comida y en el bloque de esa comida en Hoy.
 */
export function MealOptions({ date, meal, onDone }: { date: string; meal: Meal; onDone: () => void }) {
  const toast = useToast();
  const { data: choices = [] } = useMealChoices(date);
  const { data: settings } = useSettings();
  const choose = useChooseMeal();
  const { data: own = [] } = useOwnMeals(meal);
  const ownActions = useOwnMealActions(meal);
  const [writing, setWriting] = useState(false);
  /** El plato abierto, con lo que lleva y sus variantes. */
  const [open, setOpen] = useState<{ dish: string; version: string } | null>(null);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<string | null>(null);

  const def = findMeal(meal);
  const current = choices.find((c) => c.meal === meal);
  const dishes = visibleDishes(def, settings?.hiddenFoods ?? []);

  // Lo escrito solo por hoy se muestra aparte; si está en tu lista, se marca ahí.
  const loose = current?.customName && !own.some((m) => m.name === current.customName) ? current.customName : null;

  const addOwn = (name: string, protein: number | null) => {
    whenSaved(ownActions.add.mutateAsync({ name, protein }), (added) =>
      toast.showUndo(t("“{name}” added to {meal}", { name: added.name, meal: midSentence(def.name) }), () => ownActions.remove.mutate(added.id)),
    );
    setWriting(false);
  };
  const removeOwn = (item: OwnMeal) => {
    ownActions.remove.mutate(item.id);
    toast.showUndo(t("“{name}” removed from {meal}", { name: item.name, meal: midSentence(def.name) }), () => ownActions.restore.mutate(item.id));
  };

  const save = (pick: MealPick | null) => {
    const previous = toPick(current);
    choose.mutate({ date, meal, pick });
    onDone();
    const label = pick ? ("optionKey" in pick ? choiceName(pick) : pick.customName) : null;
    toast.showUndo(label ? `${def.name}: ${label}` : t("{name} cleared", { name: def.name }), () => choose.mutate({ date, meal, pick: previous }));
  };

  if (writing) {
    return (
      <MealForm
        mealName={def.name}
        isRepeated={(name) => hasOwnMeal(own, name)}
        onCancel={() => setWriting(false)}
        onKeep={addOwn}
        onToday={(name, protein) => save({ customName: name, customProtein: protein })}
      />
    );
  }
  const viewing = dishes.find((dish) => dish.key === open?.dish);
  if (viewing) {
    return (
      <DishDetail
        dish={viewing}
        initialKey={open?.version}
        target={def.target}
        chosen={current?.optionKey ? { key: current.optionKey, amount: current.amount } : null}
        onBack={() => setOpen(null)}
        onChoose={(pick) => {
          setOpen(null);
          save(pick);
        }}
      />
    );
  }
  const card = (key: string, name: string, protein: number | null, detail: string, pick: MealPick, active: boolean, onRemove?: () => void) => (
    <MealCard key={key} name={name} detail={detail} protein={protein} active={active} icon={MEAL_ICONS[meal]} onOpen={() => save(active ? null : pick)} onRemove={onRemove} />
  );
  // Con pocos platos se ven todos de una; buscar y filtrar aparece donde hay muchos.
  const many = dishes.length > 12;
  const inGroup = DISH_GROUPS.find((g) => g.key === group)?.dishes;
  const filtering = query.trim() !== "" || inGroup !== undefined;
  const shownDishes = dishes.flatMap((dish) => {
    if (inGroup && !inGroup.includes(dish.key)) return [];
    const chosen = dish.versions.find((version) => version.key === current?.optionKey);
    // Al buscar "napolitana" se muestra esa variante, no la primera del plato.
    const version = query.trim() ? dish.versions.find((v) => matches(v.name, query)) : (chosen ?? dish.versions[0]);
    return version ? [{ dish, version, active: version === chosen }] : [];
  });
  const shownOwn = own.filter((item) => !inGroup && matches(item.name, query));
  return (
    <div className="flex flex-col gap-3">
      {many && (
        <>
          <label className="relative block">
            <span className="sr-only">{t("Search for a meal")}</span>
            <Icon name="search" size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("e.g. empanadas, stew, pie")}
              className="h-12 w-full rounded-xl bg-bg pr-3 pl-10.5 text-base text-ink placeholder:text-muted"
            />
          </label>
          <div role="group" aria-label={t("Kinds of food")} className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
            {[{ key: null, label: t("All of it") }, ...DISH_GROUPS].map((g) => (
              <button
                key={g.key ?? "all"}
                type="button"
                aria-pressed={group === g.key}
                onClick={() => setGroup(g.key)}
                className={cn(
                  "min-h-11 flex-none cursor-pointer rounded-full px-4 text-sm font-semibold transition-[background-color,transform] active:scale-95",
                  group === g.key ? "bg-food text-bg" : "bg-bg text-ink",
                )}
              >
                {g.label}
              </button>
            ))}
          </div>
        </>
      )}
      <p className="text-[15px] font-semibold">{t("Aim for {grams} g of protein", { grams: def.target })}</p>
      {dishes.length === 0 && own.length === 0 && <p className="text-sm text-muted">{t("You hid these foods in Settings. You can still add your own.")}</p>}
      {filtering && shownDishes.length + shownOwn.length === 0 && <p className="text-sm text-muted">{t("It's not on the list. Add it with “Something else”.")}</p>}
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(200px,1fr))]">
        {loose && !filtering && card("today", loose, current?.customProtein ?? null, t("Just today"), { customName: loose, customProtein: null }, true)}
        {shownOwn.map((item) =>
          card(item.id, item.name, item.protein, t("Yours"), { customName: item.name, customProtein: item.protein }, item.name === current?.customName, () => removeOwn(item)),
        )}
        {shownDishes.map(({ dish, version, active }) => {
          const amount = active ? current?.amount : null;
          return (
            <MealCard
              key={dish.key}
              name={version.name}
              amount={amountLabel(version, amount)}
              detail={dish.versions.length > 1 ? plural(dish.versions.length, "{count} version", "{count} versions") : dish.why}
              protein={proteinOf(version, amount)}
              active={active}
              icon={MEAL_ICONS[meal]}
              optionKey={version.key}
              onOpen={() => setOpen({ dish: dish.key, version: version.key })}
              onPick={() => save(active ? null : { optionKey: version.key })}
            />
          );
        })}
        <li>
          <button
            type="button"
            onClick={() => setWriting(true)}
            className="flex size-full min-h-34 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl bg-food-soft p-3 text-[15px] font-semibold text-food-ink transition-transform active:scale-[0.97]"
          >
            <Icon name="plus" size={24} strokeWidth={2.5} />
            {t("Something else")}
          </button>
        </li>
      </ul>
    </div>
  );
}
