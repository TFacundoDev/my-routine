"use client";

import { useState } from "react";
import { useSettings } from "@/modules/settings";
import { cn } from "@/shared/lib/cn";
import { Button, Icon, Sheet, useToast } from "@/shared/ui";
import { useChooseMeal, useMealChoices, useOwnMealActions, useOwnMeals } from "../application/use-meals";
import { choiceName, findMeal, hasOwnMeal, visibleOptions, type Meal, type MealChoice, type MealPick, type OwnMeal } from "../domain/meals";

interface MealPickerProps {
  date: string;
  /** Comida a elegir; null cierra el panel. */
  meal: Meal | null;
  /** Abrir directo en "Agregar a la lista". */
  adding?: boolean;
  onClose: () => void;
}

const toPick = (choice: MealChoice | undefined): MealPick | null => {
  if (choice?.customName) return { customName: choice.customName, customProtein: choice.customProtein };
  if (choice?.optionKey) return { optionKey: choice.optionKey };
  return null;
};

/** Panel que sube desde abajo (celular) para anotar qué comiste en una comida. */
export function MealPicker({ date, meal, adding = false, onClose }: MealPickerProps) {
  const def = meal ? findMeal(meal) : null;
  return (
    <Sheet open={def !== null} onClose={onClose} title={def?.name ?? ""}>
      {meal && <MealOptions key={meal} date={date} meal={meal} adding={adding} onDone={onClose} />}
    </Sheet>
  );
}

/**
 * Las opciones de una comida: elegir una de la lista, agregar una propia o anotar otra cosa solo por hoy.
 * Se usa en Comida y en el bloque de esa comida en Hoy.
 */
export function MealOptions({ date, meal, adding = false, onDone }: { date: string; meal: Meal; adding?: boolean; onDone: () => void }) {
  const toast = useToast();
  const { data: choices = [] } = useMealChoices(date);
  const { data: settings } = useSettings();
  const choose = useChooseMeal();
  const { data: own = [] } = useOwnMeals(meal);
  const ownActions = useOwnMealActions(meal);
  // "list": se guarda en la lista de esta comida. "today": algo distinto solo por hoy.
  const [form, setForm] = useState<"list" | "today" | null>(adding ? "list" : null);

  const def = findMeal(meal);
  const current = choices.find((c) => c.meal === meal);
  const options = visibleOptions(def, settings?.hiddenFoods ?? []);

  // Lo escrito solo por hoy se muestra aparte; si está en tu lista, se marca ahí.
  const loose = current?.customName && !own.some((m) => m.name === current.customName) ? current.customName : null;

  const addOwn = (name: string, protein: number | null) => {
    // mutateAsync: el aviso sale aunque la ventana ya se haya cerrado.
    void ownActions.add.mutateAsync({ name, protein }).then((added) => toast.showUndo(`“${added.name}” added to ${def.name}`, () => ownActions.remove.mutate(added.id)));
    setForm(null);
  };
  const removeOwn = (item: OwnMeal) => {
    ownActions.remove.mutate(item.id);
    toast.showUndo(`“${item.name}” removed from ${def.name}`, () => ownActions.restore.mutate(item.id));
  };

  const save = (pick: MealPick | null) => {
    const previous = toPick(current);
    choose.mutate({ date, meal, pick });
    onDone();
    const label = pick ? ("optionKey" in pick ? choiceName({ optionKey: pick.optionKey }) : pick.customName) : null;
    toast.showUndo(label ? `${def.name}: ${label}` : `${def.name} cleared`, () => choose.mutate({ date, meal, pick: previous }));
  };

  return (
    <div className="flex flex-col gap-2">
      <p className="text-[13px] text-muted">
        {def.tip} Goal: ~{def.target} g of protein.
      </p>

      {form ? (
        <MealForm
          key={form}
          title={form === "list" ? `Add to ${def.name}` : "Something else"}
          hint={form === "list" ? "It stays on your list to choose any day." : "Just for today."}
          submitLabel={form === "list" ? "Add" : "Save"}
          isRepeated={(name) => form === "list" && hasOwnMeal(own, name)}
          onCancel={() => setForm(null)}
          onSubmit={(name, protein) => (form === "list" ? addOwn(name, protein) : save({ customName: name, customProtein: protein }))}
        />
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <Button className="gap-1 px-2 whitespace-nowrap" onClick={() => setForm("list")}>
            <Icon name="plus" size={16} />
            Add a meal
          </Button>
          <Button onClick={() => setForm("today")}>Something else</Button>
        </div>
      )}

      {loose && <OptionButton name={loose} detail="Just today" protein={current?.customProtein ?? null} active onClick={() => save(null)} />}
      {own.map((item) => {
        const active = item.name === current?.customName;
        return (
          <OptionButton
            key={item.id}
            name={item.name}
            detail="Added by you"
            protein={item.protein}
            active={active}
            onClick={() => save(active ? null : { customName: item.name, customProtein: item.protein })}
            onRemove={() => removeOwn(item)}
          />
        );
      })}

      {options.length === 0 && own.length === 0 && <p className="py-2 text-sm text-muted">No options: you hid their foods in Settings. You can add your own.</p>}
      {options.map((option) => {
        const active = option.key === current?.optionKey;
        return (
          <OptionButton
            key={option.key}
            name={option.name}
            detail={option.why}
            protein={option.protein}
            active={active}
            onClick={() => save(active ? null : { optionKey: option.key })}
          />
        );
      })}
    </div>
  );
}

interface MealFormProps {
  title: string;
  hint: string;
  submitLabel: string;
  /** Ya está en la lista: no se vuelve a agregar. */
  isRepeated: (name: string) => boolean;
  onSubmit: (name: string, protein: number | null) => void;
  onCancel: () => void;
}

/** Nombre y proteína aproximada de una comida escrita a mano. */
function MealForm({ title, hint, submitLabel, isRepeated, onSubmit, onCancel }: MealFormProps) {
  const [name, setName] = useState("");
  const [protein, setProtein] = useState("");
  const grams = protein.trim() === "" ? null : Number(protein);
  const repeated = isRepeated(name);
  const valid = name.trim().length > 0 && !repeated && (grams === null || (Number.isInteger(grams) && grams >= 0 && grams <= 300));
  return (
    <form
      className="flex flex-col gap-2 rounded-2xl border-2 border-line-soft bg-bg p-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSubmit(name.trim(), grams);
      }}
    >
      <div className="flex flex-col">
        <h3 className="text-[15px] font-semibold">{title}</h3>
        <p className="text-[13px] text-muted">{hint}</p>
      </div>
      <input
        aria-label="What meal"
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. Beef empanadas"
        className="h-12 rounded-xl border border-line bg-surface px-3 text-base"
      />
      {repeated && <p className="text-[13px] text-warn-ink">It&apos;s already on your list.</p>}
      <label className="flex items-center gap-2 text-sm text-muted">
        <input
          aria-label="Approximate protein in grams"
          value={protein}
          onChange={(e) => setProtein(e.target.value)}
          inputMode="numeric"
          placeholder="?"
          className="h-12 w-20 rounded-xl border border-line bg-surface px-3 text-base text-ink"
        />
        g of protein, more or less. Not sure? Leave it empty.
      </label>
      <div className="grid grid-cols-2 gap-2">
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary" disabled={!valid}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

function OptionButton({
  name,
  detail,
  protein,
  active,
  onClick,
  onRemove,
}: {
  name: string;
  detail: string;
  protein: number | null;
  active: boolean;
  onClick: () => void;
  onRemove?: () => void;
}) {
  const option = (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex min-h-14 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-left",
        active ? "border-food bg-food-soft" : "border-line-soft bg-bg",
      )}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[15px] font-semibold">{name}</span>
        <span className={cn("text-[13px]", active ? "text-food-ink" : "text-muted")}>{detail}</span>
      </span>
      <span className="flex flex-none items-center gap-2">
        {protein !== null && <span className="text-sm font-semibold">{protein} g</span>}
        <span
          aria-hidden="true"
          className={cn("flex size-6 items-center justify-center rounded-full border-2 transition-colors", active ? "border-food bg-food text-bg" : "border-line")}
        >
          {active && <Icon name="check" size={14} strokeWidth={3} className="animate-[bounce-in_320ms_ease-out]" />}
        </span>
      </span>
    </button>
  );
  if (!onRemove) return option;
  return (
    <div className="flex items-center gap-1">
      {option}
      <button
        type="button"
        aria-label={`Remove ${name} from the list`}
        onClick={onRemove}
        className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-surface-muted"
      >
        <Icon name="trash" size={18} />
      </button>
    </div>
  );
}
