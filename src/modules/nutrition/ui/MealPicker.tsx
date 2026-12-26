"use client";

import { useState } from "react";
import { useSettings } from "@/modules/settings";
import { midSentence, t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { whenSaved } from "@/shared/query/when-saved";
import { Button, Icon, Sheet, useToast } from "@/shared/ui";
import { useChooseMeal, useMealChoices, useOwnMealActions, useOwnMeals } from "../application/use-meals";
import { choiceName, findMeal, hasOwnMeal, splitName, visibleOptions, type Meal, type MealChoice, type MealPick, type OwnMeal } from "../domain/meals";

interface MealPickerProps {
  date: string;
  /** Comida a elegir; null cierra el panel. */
  meal: Meal | null;
  onClose: () => void;
}

const toPick = (choice: MealChoice | undefined): MealPick | null => {
  if (choice?.customName) return { customName: choice.customName, customProtein: choice.customProtein };
  if (choice?.optionKey) return { optionKey: choice.optionKey };
  return null;
};

/** Panel que sube desde abajo (celular) para anotar qué comiste en una comida. */
export function MealPicker({ date, meal, onClose }: MealPickerProps) {
  const def = meal ? findMeal(meal) : null;
  return (
    <Sheet open={def !== null} onClose={onClose} title={def?.name ?? ""}>
      {meal && <MealOptions key={meal} date={date} meal={meal} onDone={onClose} />}
    </Sheet>
  );
}

/**
 * Las opciones de una comida como platos para tocar, con su proteína en grande. El último sirve para anotar
 * otra cosa, solo por hoy o para tenerla en la lista. Se usa en Comida y en el bloque de esa comida en Hoy.
 */
export function MealOptions({ date, meal, onDone }: { date: string; meal: Meal; onDone: () => void }) {
  const toast = useToast();
  const { data: choices = [] } = useMealChoices(date);
  const { data: settings } = useSettings();
  const choose = useChooseMeal();
  const { data: own = [] } = useOwnMeals(meal);
  const ownActions = useOwnMealActions(meal);
  const [writing, setWriting] = useState(false);

  const def = findMeal(meal);
  const current = choices.find((c) => c.meal === meal);
  const options = visibleOptions(def, settings?.hiddenFoods ?? []);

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
    const label = pick ? ("optionKey" in pick ? choiceName({ optionKey: pick.optionKey }) : pick.customName) : null;
    toast.showUndo(label ? `${def.name}: ${label}` : t("{name} cleared", { name: def.name }), () => choose.mutate({ date, meal, pick: previous }));
  };

  const plate = (option: { key: string; name: string; protein: number | null; detail: string }, pick: MealPick, active: boolean, onRemove?: () => void) => (
    <Plate
      key={option.key}
      name={option.name}
      detail={option.detail}
      protein={option.protein}
      target={def.target}
      active={active}
      onClick={() => save(active ? null : pick)}
      onRemove={onRemove}
    />
  );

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
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[15px] font-semibold">{t("Aim for {grams} g of protein", { grams: def.target })}</p>
      {options.length === 0 && own.length === 0 && <p className="text-sm text-muted">{t("You hid these foods in Settings. You can still add your own.")}</p>}
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(190px,1fr))]">
        {loose && plate({ key: "today", name: loose, protein: current?.customProtein ?? null, detail: t("Just today") }, { customName: loose, customProtein: null }, true)}
        {own.map((item) =>
          plate(
            { key: item.id, name: item.name, protein: item.protein, detail: t("Yours") },
            { customName: item.name, customProtein: item.protein },
            item.name === current?.customName,
            () => removeOwn(item),
          ),
        )}
        {options.map((option) => plate({ ...option, detail: option.why }, { optionKey: option.key }, option.key === current?.optionKey))}
        <li>
          <button
            type="button"
            onClick={() => setWriting(true)}
            className="flex size-full min-h-34 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-line p-3 text-[15px] font-semibold text-food transition-transform active:scale-[0.97]"
          >
            <Icon name="plus" size={24} strokeWidth={2.5} />
            {t("Something else")}
          </button>
        </li>
      </ul>
    </div>
  );
}

interface MealFormProps {
  mealName: string;
  /** Ya está en la lista: no se vuelve a agregar. */
  isRepeated: (name: string) => boolean;
  /** Queda en la lista, para elegirla cualquier día. */
  onKeep: (name: string, protein: number | null) => void;
  /** Se anota solo por hoy. */
  onToday: (name: string, protein: number | null) => void;
  onCancel: () => void;
}

/** Nombre y proteína aproximada de una comida escrita a mano, y qué hacer con ella. */
function MealForm({ mealName, isRepeated, onKeep, onToday, onCancel }: MealFormProps) {
  const [name, setName] = useState("");
  const [protein, setProtein] = useState("");
  const grams = protein.trim() === "" ? null : Number(protein);
  const repeated = isRepeated(name);
  const valid = name.trim().length > 0 && !repeated && (grams === null || (Number.isInteger(grams) && grams >= 0 && grams <= 300));
  return (
    <form
      className="flex animate-[fade-in_160ms_ease-out] flex-col gap-2 rounded-2xl bg-bg p-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onToday(name.trim(), grams);
      }}
    >
      <div className="flex items-center justify-between pl-1">
        <h3 className="font-display text-lg font-bold">{t("Something else")}</h3>
        <button type="button" aria-label={t("Cancel")} onClick={onCancel} className="flex size-11 cursor-pointer items-center justify-center rounded-xl text-muted">
          <Icon name="close" size={18} />
        </button>
      </div>
      <div className="flex gap-2">
        <input
          aria-label={t("What meal")}
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t("e.g. Beef empanadas")}
          className="h-13 min-w-0 flex-1 rounded-xl bg-surface px-3.5 text-base placeholder:text-muted"
        />
        <label className="flex h-13 w-24 flex-none items-center rounded-xl bg-surface pr-3 text-muted outline-accent focus-within:outline-2">
          <input
            aria-label={t("Approximate protein in grams")}
            value={protein}
            onChange={(e) => setProtein(e.target.value)}
            inputMode="numeric"
            placeholder="?"
            className="h-full min-w-0 flex-1 rounded-xl bg-transparent pl-3.5 text-base text-ink placeholder:text-muted focus-visible:outline-none!"
          />
          g
        </label>
      </div>
      {repeated && <p className="px-1 text-[13px] text-warn-ink">{t("It's already on your list.")}</p>}
      <div className="grid grid-cols-2 gap-2">
        <Button className="px-2" disabled={!valid} onClick={() => onKeep(name.trim(), grams)}>
          {t("Add to {meal}", { meal: midSentence(mealName) })}
        </Button>
        <Button type="submit" variant="primary" className="px-2" disabled={!valid}>
          {t("Just today")}
        </Button>
      </div>
    </form>
  );
}

interface PlateProps {
  name: string;
  detail: string;
  protein: number | null;
  /** Proteína orientativa de la comida: la barra muestra cuánto cubre este plato. */
  target: number;
  active: boolean;
  onClick: () => void;
  onRemove?: (() => void) | undefined;
}

/** Un plato: su proteína en grande, cuánto cubre de la meta y qué lleva. Elegido, se llena de color. */
function Plate({ name, detail, protein, target, active, onClick, onRemove }: PlateProps) {
  const { main, sides } = splitName(name);
  return (
    <li className="relative">
      <button
        type="button"
        aria-pressed={active}
        aria-label={protein === null ? name : `${name}, ${protein} g`}
        onClick={onClick}
        className={cn(
          "flex size-full min-h-34 cursor-pointer flex-col gap-2 rounded-2xl p-3.5 text-left transition-[background-color,color,transform] duration-200 active:scale-[0.97]",
          active ? "bg-food text-bg" : "bg-bg hover:bg-food-soft",
        )}
      >
        <span className="flex h-7 w-full items-center gap-2">
          <span className="font-display text-2xl leading-none font-bold tabular-nums">
            {protein ?? "?"}
            <span className="text-base"> g</span>
          </span>
          {active && <Icon name="check" size={22} strokeWidth={3} className="animate-[bounce-in_320ms_ease-out]" />}
        </span>
        <span aria-hidden="true" className={cn("h-1.5 w-full overflow-hidden rounded-full", active ? "bg-bg/25" : "bg-line-soft")}>
          <span className={cn("block h-full rounded-full", active ? "bg-bg" : "bg-food")} style={{ width: `${Math.min(100, ((protein ?? 0) / target) * 100)}%` }} />
        </span>
        <span className="flex flex-col gap-0.5 pt-1">
          <span className="text-[15px] leading-snug font-semibold break-words">{main}</span>
          <span className={cn("text-[13px] leading-snug", active ? "font-medium" : "text-muted")}>{sides ? `+ ${sides}` : detail}</span>
        </span>
      </button>
      {onRemove && (
        <button
          type="button"
          aria-label={t("Remove {name} from the list", { name })}
          onClick={onRemove}
          className={cn("absolute top-1 right-1 flex size-11 cursor-pointer items-center justify-center rounded-xl", active ? "text-bg" : "text-muted hover:text-danger")}
        >
          <Icon name="trash" size={18} />
        </button>
      )}
    </li>
  );
}
