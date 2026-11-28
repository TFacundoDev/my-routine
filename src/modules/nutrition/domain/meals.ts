import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";

export const mealSchema = z.enum(["breakfast", "snack", "dessert"]);
export type Meal = z.infer<typeof mealSchema>;

/** Alimentos que se pueden ocultar desde Ajustes ("no como esto"). */
export const FOODS = [
  { key: "eggs", label: "Huevos" },
  { key: "oats", label: "Avena" },
  { key: "tuna", label: "Atún" },
  { key: "yogurt", label: "Yogur" },
  { key: "peanut", label: "Maní" },
  { key: "cheese", label: "Queso" },
  { key: "ham", label: "Jamón" },
  { key: "milk", label: "Leche" },
] as const;
export type FoodKey = (typeof FOODS)[number]["key"];

export interface MealOption {
  key: string;
  name: string;
  protein: number;
  why: string;
  foods: FoodKey[];
}

export interface MealDef {
  meal: Meal;
  name: string;
  /** Desde qué hora es la comida "actual" (minutos desde la medianoche). */
  fromMinute: number;
  options: MealOption[];
}

export const MEALS: MealDef[] = [
  {
    meal: "breakfast",
    name: "Desayuno",
    fromMinute: 0,
    options: [
      { key: "b-eggs", name: "3 huevos revueltos + tostadas", protein: 25, why: "Proteína completa para arrancar", foods: ["eggs"] },
      { key: "b-oats", name: "Avena con leche, banana y maní", protein: 20, why: "Energía que dura toda la mañana", foods: ["oats", "milk", "peanut"] },
      { key: "b-cheese", name: "Tostadas con queso + leche", protein: 24, why: "Rápido, sin cocinar", foods: ["cheese", "milk"] },
      { key: "b-shake", name: "Licuado de leche, avena y maní", protein: 22, why: "Para días sin hambre", foods: ["milk", "oats", "peanut"] },
    ],
  },
  {
    meal: "snack",
    name: "Merienda",
    fromMinute: 12 * 60,
    options: [
      { key: "s-sandwich", name: "Sándwich de jamón y queso + leche", protein: 30, why: "Llegás cargado a la tarde de trabajo", foods: ["ham", "cheese", "milk"] },
      { key: "s-tuna", name: "Atún con pan o galletas", protein: 28, why: "Mucha proteína, liviano", foods: ["tuna"] },
      { key: "s-yogurt", name: "Yogur con granola y fruta", protein: 15, why: "Liviano; sumale un huevo si podés", foods: ["yogurt"] },
      { key: "s-shake", name: "Licuado de leche, banana y maní", protein: 20, why: "Fácil de llevar", foods: ["milk", "peanut"] },
    ],
  },
  {
    meal: "dessert",
    name: "Postre",
    fromMinute: 20 * 60,
    options: [
      { key: "d-yogurt", name: "Yogur bebible o griego", protein: 12, why: "Proteína lenta para la noche", foods: ["yogurt"] },
      { key: "d-cheese", name: "Queso fresco + dulce de batata", protein: 12, why: "El clásico, suma calorías", foods: ["cheese"] },
      { key: "d-cocoa", name: "Leche con cacao", protein: 9, why: "Simple y calórico", foods: ["milk"] },
      { key: "d-flan", name: "Flan o postre de leche", protein: 8, why: "Si querés algo dulce", foods: ["milk", "eggs"] },
    ],
  },
];

/** Proteína estimada de almuerzo y cena (las cocina otra persona: se cuenta una porción típica). */
export const MAIN_MEALS_PROTEIN = 70;

export const mealChoiceSchema = baseEntitySchema.extend({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  meal: mealSchema,
  optionKey: z.string().nullable(),
});
export type MealChoice = z.infer<typeof mealChoiceSchema>;

export function findOption(key: string | null): MealOption | undefined {
  if (!key) return undefined;
  for (const m of MEALS) {
    const found = m.options.find((o) => o.key === key);
    if (found) return found;
  }
  return undefined;
}

export function proteinForDay(choices: Pick<MealChoice, "optionKey">[]): number {
  return MAIN_MEALS_PROTEIN + choices.reduce((sum, c) => sum + (findOption(c.optionKey)?.protein ?? 0), 0);
}

export function visibleOptions(def: MealDef, hiddenFoods: readonly string[]): MealOption[] {
  return def.options.filter((o) => !o.foods.some((f) => hiddenFoods.includes(f)));
}

/** La comida que corresponde según la hora (la última cuyo horario ya empezó). */
export function currentMeal(minuteOfDay: number): Meal {
  let current: Meal = "breakfast";
  for (const m of MEALS) if (minuteOfDay >= m.fromMinute) current = m.meal;
  return current;
}
