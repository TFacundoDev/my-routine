"use client";

import { useState } from "react";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Button, Icon, ProgressBar } from "@/shared/ui";
import type { Dish } from "../domain/dishes";
import { portions } from "../domain/ingredients";
import { photo } from "../domain/photos";
import { MealPhoto } from "./MealPhoto";

interface DishDetailProps {
  dish: Dish;
  /** Proteína orientativa de la comida. */
  target: number;
  /** La variante que ya está elegida hoy, de este plato o de otro. */
  chosenKey: string | null;
  onBack: () => void;
  /** null: dejar la comida sin elegir. */
  onChoose: (key: string | null) => void;
}

/** Un plato abierto: la foto, sus variantes, y cuánto lleva de cada cosa la que se está mirando. */
export function DishDetail({ dish, target, chosenKey, onBack, onChoose }: DishDetailProps) {
  const [key, setKey] = useState(dish.versions.some((v) => v.key === chosenKey) ? chosenKey : dish.versions[0].key);
  const version = dish.versions.find((v) => v.key === key) ?? dish.versions[0];
  const chosen = version.key === chosenKey;
  const { credit, page } = photo(version.photo);
  return (
    <section aria-label={version.name} className="flex animate-[fade-in_160ms_ease-out] flex-col gap-4">
      <button type="button" onClick={onBack} className="-mt-1 -ml-1 flex min-h-11 cursor-pointer items-center gap-1 self-start text-sm font-semibold text-food">
        <Icon name="chevronLeft" size={18} />
        {t("See all the options")}
      </button>
      <div className="flex flex-col gap-4 xl:grid xl:grid-cols-2 xl:items-start xl:gap-6">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <MealPhoto name={version.photo} icon="food" sizes="(min-width: 1024px) 400px, 100vw" className="aspect-[16/10] w-full rounded-2xl" />
            <a href={page} target="_blank" rel="noopener noreferrer" className="self-end text-xs text-muted">
              {t("Photo: {credit}", { credit })}
            </a>
          </div>
          <div className="flex flex-col gap-0.5">
            <h3 className="font-display text-xl leading-snug font-bold break-words">{version.name}</h3>
            <p className="text-sm text-muted">{dish.why}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex-none font-display text-2xl font-bold tabular-nums">{t("{grams} g protein", { grams: version.protein })}</span>
            <ProgressBar value={Math.min(version.protein, target)} max={target} tone="food" className="flex-1" label={t("Protein for this meal")} />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h4 className="text-[15px] font-semibold">{t("What's in it, for one person")}</h4>
            <ul aria-label={t("Ingredients")} className="flex flex-col divide-y divide-line-soft">
              {portions(version.recipe).map((portion) => (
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
                      onClick={() => setKey(v.key)}
                      className={cn(
                        "flex min-h-13 cursor-pointer items-center gap-3 rounded-2xl border-2 bg-bg px-3 py-2 text-left transition-transform active:scale-[0.98]",
                        active ? "border-food" : "border-transparent",
                      )}
                    >
                      <span className="min-w-0 flex-1 text-[15px] leading-snug font-semibold">{v.name}</span>
                      <span className="flex-none font-display text-base font-bold tabular-nums">{v.protein} g</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <Button variant={chosen ? "secondary" : "primary"} size="lg" onClick={() => onChoose(chosen ? null : version.key)}>
            {chosen ? t("Take it off today") : t("I'm having this")}
          </Button>
        </div>
      </div>
    </section>
  );
}
