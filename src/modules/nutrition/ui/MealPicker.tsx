"use client";

import { useState } from "react";
import { useSettings } from "@/modules/settings";
import { cn } from "@/shared/lib/cn";
import { Button, Icon, Sheet, useToast } from "@/shared/ui";
import { useChooseMeal, useMealChoices } from "../application/use-meals";
import { choiceName, findMeal, visibleOptions, type Meal, type MealChoice, type MealPick } from "../domain/meals";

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
      {meal && <MealOptions key={meal} date={date} meal={meal} onDone={onClose} scroll />}
    </Sheet>
  );
}

/**
 * Las opciones de una comida: elegir una de la lista u otra cosa escrita a mano.
 * En el celular va dentro del panel; en la compu, directo en la pantalla.
 */
export function MealOptions({ date, meal, onDone, scroll = false }: { date: string; meal: Meal; onDone: () => void; scroll?: boolean }) {
  const toast = useToast();
  const { data: choices = [] } = useMealChoices(date);
  const { data: settings } = useSettings();
  const choose = useChooseMeal();
  const [customOpen, setCustomOpen] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customProtein, setCustomProtein] = useState("");

  const def = findMeal(meal);
  const current = choices.find((c) => c.meal === meal);
  const options = visibleOptions(def, settings?.hiddenFoods ?? []);

  const close = () => {
    setCustomOpen(false);
    setCustomName("");
    setCustomProtein("");
    onDone();
  };

  const save = (pick: MealPick | null) => {
    const previous = toPick(current);
    choose.mutate({ date, meal, pick });
    close();
    const label = pick ? ("optionKey" in pick ? choiceName({ optionKey: pick.optionKey }) : pick.customName) : null;
    toast.showUndo(label ? `${def.name}: ${label}` : `${def.name} sin anotar`, () => choose.mutate({ date, meal, pick: previous }));
  };

  const parsedProtein = customProtein.trim() === "" ? null : Number(customProtein);
  const proteinValid = parsedProtein === null || (Number.isInteger(parsedProtein) && parsedProtein >= 0 && parsedProtein <= 300);

  return (
        <div className={cn("flex flex-col gap-2", scroll && "-mx-1 max-h-[70dvh] overflow-y-auto px-1 pb-1")}>
          <p className="flex-none text-[13px] text-muted">
            {def.tip} Meta: ~{def.target} g de proteína.
          </p>

          {current?.customName && (
            <OptionButton
              name={current.customName}
              detail="Lo escribiste vos"
              protein={current.customProtein}
              active
              onClick={() => save(null)}
            />
          )}

          {options.length === 0 && <p className="py-2 text-sm text-muted">Ocultaste todas las opciones de esta comida desde Ajustes.</p>}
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

          {customOpen ? (
            <form
              className="flex flex-none flex-col gap-2 rounded-2xl border-2 border-line-soft bg-bg p-3"
              onSubmit={(e) => {
                e.preventDefault();
                const name = customName.trim();
                if (!name || !proteinValid) return;
                save({ customName: name, customProtein: parsedProtein });
              }}
            >
              <input
                aria-label="Qué comiste"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Ej. Empanadas de carne"
                className="h-12 rounded-xl border border-line bg-surface px-3 text-base"
              />
              <label className="flex items-center gap-2 text-sm text-muted">
                <input
                  aria-label="Proteína aproximada en gramos"
                  value={customProtein}
                  onChange={(e) => setCustomProtein(e.target.value)}
                  inputMode="numeric"
                  placeholder="?"
                  className="h-12 w-20 rounded-xl border border-line bg-surface px-3 text-base text-ink"
                />
                g de proteína aprox. Si no sabés, dejalo vacío.
              </label>
              <Button type="submit" variant="primary" disabled={!customName.trim() || !proteinValid}>
                Anotar
              </Button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setCustomOpen(true)}
              className="flex min-h-14 flex-none cursor-pointer items-center gap-2 rounded-2xl border-2 border-dashed border-line px-3.5 text-left text-[15px] font-semibold text-muted"
            >
              <Icon name="plus" size={18} />
              Comí otra cosa
            </button>
          )}
        </div>
  );
}

function OptionButton({ name, detail, protein, active, onClick }: { name: string; detail: string; protein: number | null; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex min-h-14 flex-none cursor-pointer items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-left",
        active ? "border-ok bg-ok-soft" : "border-line-soft bg-bg",
      )}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[15px] font-semibold">{name}</span>
        <span className={cn("text-[13px]", active ? "text-ok-ink" : "text-muted")}>{detail}</span>
      </span>
      <span className="flex flex-none items-center gap-2">
        {protein !== null && <span className="text-sm font-semibold">{protein} g</span>}
        <span
          aria-hidden="true"
          className={cn("flex size-6 items-center justify-center rounded-full border-2", active ? "border-ok bg-ok text-white" : "border-line")}
        >
          {active && <Icon name="check" size={14} strokeWidth={3} />}
        </span>
      </span>
    </button>
  );
}
