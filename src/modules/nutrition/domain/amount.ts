import type { MealOption } from "./dishes";
import { measured, scaleRecipe, type Recipe } from "./ingredients";

/* Cuánto se come de un plato, contado en su medida: 5 empanadas, 1½ porciones. Sin decirlo, es lo habitual. */

type Amount = number | null | undefined;

export const amountOf = (option: MealOption, amount: Amount): number => amount ?? option.serving.count;

const factor = (option: MealOption, amount: Amount) => amountOf(option, amount) / option.serving.count;

export const proteinOf = (option: MealOption, amount: Amount): number => Math.round(option.protein * factor(option, amount));

export const recipeOf = (option: MealOption, amount: Amount): Recipe => scaleRecipe(option.recipe, factor(option, amount));

/** Cuánto hay que comer para llegar a esos gramos de proteína, en cantidades que se puedan servir. */
export function amountFor(option: MealOption, grams: number): number {
  const { count, step } = option.serving;
  const steps = (grams / option.protein) * (count / step);
  // Un pelo menos: que quedar a medio gramo no sume otra empanada.
  return Math.max(1, Math.ceil(steps - 0.05)) * step;
}

/** "5 unidades". Null cuando es una porción común, que no hace falta aclarar. */
export function amountLabel(option: MealOption, amount: Amount): string | null {
  const value = amountOf(option, amount);
  return option.serving.count === 1 && value === 1 ? null : measured(option.serving.measure, value);
}
