"use client";

import { useState } from "react";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Button, Icon, ProgressBar, Stepper } from "@/shared/ui";
import { amountFor, amountOf, proteinOf, recipeOf } from "../domain/amount";
import type { Dish } from "../domain/dishes";
import { measured, portions, recipeGrams } from "../domain/ingredients";
import { MealImage } from "./MealImage";

interface DishDetailProps {
  dish: Dish;
  /** Proteína orientativa de la comida. */
  target: number;
  /** Con cuál se abre, si no hay una elegida. */
  initialKey?: string | undefined;
  /** Lo que ya está elegido hoy, de este plato o de otro. */
  chosen: { key: string; amount: number | null } | null;
  onBack: () => void;
  /** null: dejar la comida sin elegir. */
  onChoose: (pick: { optionKey: string; amount: number | null } | null) => void;
}

/** Un plato abierto: el dibujo, sus variantes, y cuánto lleva de cada cosa la que se está mirando. */
export function DishDetail({ dish, initialKey, target, chosen, onBack, onChoose }: DishDetailProps) {
  const [key, setKey] = useState(dish.versions.some((v) => v.key === chosen?.key) ? chosen?.key : initialKey);
  /** Lo que se cambió acá; null: lo ya anotado o lo habitual. */
  const [edited, setAmount] = useState<number | null>(null);
  const version = dish.versions.find((v) => v.key === key) ?? dish.versions[0];
  const saved = version.key === chosen?.key ? chosen : null;
  const amount = edited ?? amountOf(version, saved?.amount);
  const isSaved = saved !== null && amount === amountOf(version, saved.amount);
  const { count, step, measure } = version.serving;
  const protein = proteinOf(version, amount);
  const recipe = recipeOf(version, amount);
  const enough = amountFor(version, target);
  return (
    <section aria-label={version.name} className="flex animate-[fade-in_160ms_ease-out] flex-col gap-4">
      <button type="button" onClick={onBack} className="-mt-1 -ml-1 flex min-h-11 cursor-pointer items-center gap-1 self-start text-sm font-semibold text-food">
        <Icon name="chevronLeft" size={18} />
        {t("See all the options")}
      </button>
      <div className="flex flex-col gap-4 xl:grid xl:grid-cols-2 xl:items-start xl:gap-6">
        <div className="flex flex-col gap-3">
          <MealImage optionKey={version.key} icon="food" className="aspect-[4/3] w-full rounded-2xl sm:aspect-[16/10]" />
          <div className="flex flex-col gap-0.5">
            <h3 className="font-display text-xl leading-snug font-bold break-words">{version.name}</h3>
            <p className="text-sm text-muted">{dish.why}</p>
          </div>
          {/* Se puede cambiar cualquiera de los dos: cuánto se come, o a cuánta proteína se quiere llegar. */}
          <section aria-label={t("How much")} className="flex flex-col gap-2.5 rounded-2xl bg-food-soft p-3 text-food-ink">
            <div className="grid grid-cols-2 gap-2 xl:grid-cols-1">
              <Stepper
                className="bg-surface text-ink"
                label={measure === "unit" ? t("units") : t("portions")}
                name={t("How much you eat")}
                value={amount}
                step={step}
                min={step}
                max={count * 10}
                onChange={(value) => value !== null && setAmount(value)}
              />
              <Stepper
                className="bg-surface text-ink"
                label={t("g protein")}
                name={t("Protein to reach")}
                value={(version.protein * amount) / count}
                step={(version.protein * step) / count}
                min={1}
                max={version.protein * 10}
                format={(value) => String(Math.round(value))}
                onChange={(value) => value !== null && setAmount(amountFor(version, value))}
              />
            </div>
            <ProgressBar value={Math.min(protein, target)} max={target} tone="food" label={t("Protein for this meal")} />
            <button
              type="button"
              aria-pressed={amount === enough}
              onClick={() => setAmount(enough)}
              className="flex min-h-11 cursor-pointer items-center gap-2 text-left text-sm font-semibold transition-transform active:scale-[0.98]"
            >
              <Icon name={amount === enough ? "check" : "swap"} size={18} className="flex-none" />
              {t("To reach {grams} g: {amount}", { grams: target, amount: measured(measure, enough) })}
            </button>
          </section>
          {dish.versions.length > 1 && (
            <div className="flex flex-col gap-2">
              <h4 className="text-[15px] font-semibold">{t("Ways to make it")}</h4>
              <div role="group" aria-label={t("Ways to make it")} className="flex flex-col gap-1.5">
                {dish.versions.map((v) => {
                  const active = v.key === version.key;
                  return (
                    <button
                      key={v.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setKey(v.key);
                        setAmount(null);
                      }}
                      className={cn(
                        "flex min-h-13 cursor-pointer items-center gap-3 rounded-2xl border-2 bg-bg py-1 pr-3 pl-1 text-left transition-transform active:scale-[0.98]",
                        active ? "border-food" : "border-transparent",
                      )}
                    >
                      <MealImage optionKey={v.key} icon="food" className="h-12 w-16 flex-none rounded-xl" />
                      <span className="min-w-0 flex-1 text-[15px] leading-snug font-semibold">{v.name}</span>
                      <span className="flex-none font-display text-base font-bold tabular-nums">{v.protein} g</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h4 className="text-[15px] font-semibold">{t("What's in {amount}", { amount: measured(measure, amount) })}</h4>
            <p className="text-[13px] text-muted">{t("About {grams} g on the plate", { grams: recipeGrams(recipe) })}</p>
            <ul aria-label={t("Ingredients")} className="flex flex-col divide-y divide-line-soft">
              {portions(recipe).map((portion) => (
                <li key={portion.key} className="flex items-center gap-3 py-2.5">
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-[15px] leading-snug font-semibold">{portion.name}</span>
                    <span className="text-[13px] text-muted">{portion.measure}</span>
                  </span>
                  <span className="flex-none text-[15px] tabular-nums">{portion.weight}</span>
                  <span className={cn("w-22 flex-none text-right text-[13px] tabular-nums", portion.protein >= 5 ? "font-semibold text-food" : "text-muted")}>
                    {t("{grams} g protein", { grams: portion.protein })}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <Button
        variant={isSaved ? "secondary" : "primary"}
        size="lg"
        className="sticky bottom-0 flex-none shadow-lg lg:bottom-4 xl:w-[calc(50%-0.75rem)] xl:self-end"
        onClick={() => onChoose(isSaved ? null : { optionKey: version.key, amount: amount === count ? null : amount })}
      >
        {isSaved ? t("Take it off today") : t("I'm having this")}
      </Button>
    </section>
  );
}
