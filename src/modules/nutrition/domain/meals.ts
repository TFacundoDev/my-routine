import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";
import { t } from "@/shared/i18n";
import { plain } from "@/shared/lib/text";
import { amountLabel, proteinOf } from "./amount";
import { DISHES, type Dish, type MealOption } from "./dishes";

const mealSchema = z.enum(["breakfast", "lunch", "snack", "dinner", "dessert"]);
export type Meal = z.infer<typeof mealSchema>;

export interface MealDef {
  meal: Meal;
  name: string;
  /** Desde qué hora es la comida "actual" (minutos desde la medianoche). */
  fromMinute: number;
  /** Proteína orientativa para esa comida. */
  target: number;
  tip: string;
  dishes: Dish[];
}

// Acá lo mismo se almuerza que se cena: cada una muestra primero lo suyo y después lo de la otra.
export const MEALS: MealDef[] = [
  {
    meal: "breakfast",
    name: t("Breakfast"),
    fromMinute: 0,
    target: 30,
    tip: t("Start with protein and a drink: a glass of milk adds about 8 g."),
    dishes: DISHES.breakfast,
  },
  {
    meal: "lunch",
    name: t("Lunch"),
    fromMinute: 12 * 60,
    target: 40,
    tip: t("Your plate: a palm of protein, a fist of carbs, and vegetables."),
    dishes: [...DISHES.lunch, ...DISHES.dinner],
  },
  {
    meal: "snack",
    name: t("Snack"),
    fromMinute: 15 * 60,
    target: 30,
    tip: t("Always have a drink with it: milk, yogurt or a smoothie adds protein."),
    dishes: DISHES.snack,
  },
  {
    meal: "dinner",
    name: t("Dinner"),
    fromMinute: 20 * 60,
    target: 35,
    tip: t("After training: protein to recover."),
    dishes: [...DISHES.dinner, ...DISHES.lunch],
  },
  {
    meal: "dessert",
    name: t("Dessert"),
    fromMinute: 21 * 60 + 30,
    target: 12,
    tip: t("Some protein before bed helps."),
    dishes: DISHES.dessert,
  },
];

export const mealChoiceSchema = baseEntitySchema.extend({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  meal: mealSchema,
  optionKey: z.string().nullable(),
  /** Cuánto, en la medida del plato (5 empanadas). Null: lo habitual. */
  amount: z.number().positive().max(100).nullable().default(null),
  /** Algo que no está en las opciones, escrito a mano. */
  customName: z.string().nullable().default(null),
  customProtein: z.number().int().min(0).max(300).nullable().default(null),
});
export type MealChoice = z.infer<typeof mealChoiceSchema>;

/** Comida propia: una opción que agregaste a Desayuno, Almuerzo, etc. */
export const ownMealSchema = baseEntitySchema.extend({
  meal: mealSchema,
  name: z.string().min(1),
  /** Gramos aproximados; null si no se sabe. */
  protein: z.number().int().min(0).max(300).nullable(),
});
export type OwnMeal = z.infer<typeof ownMealSchema>;

/** ¿Ya está en la lista? Sin distinguir mayúsculas, tildes ni espacios de más. */
export function hasOwnMeal(own: ReadonlyArray<Pick<OwnMeal, "name">>, name: string): boolean {
  return own.some((m) => plain(m.name) === plain(name));
}

/** Lo que se elige para una comida: una opción de la lista u otra cosa escrita a mano. */
export type MealPick = { optionKey: string; amount?: number | null } | { customName: string; customProtein: number | null };

type ChoiceFields = Pick<MealChoice, "optionKey" | "amount" | "customName" | "customProtein">;

export function hasChoice(choice: Partial<ChoiceFields> | undefined): boolean {
  return Boolean(choice?.optionKey || choice?.customName);
}

export function choiceName(choice: Partial<ChoiceFields> | undefined): string | null {
  if (choice?.customName) return choice.customName;
  const option = findOption(choice?.optionKey ?? null);
  if (!option) return null;
  const amount = amountLabel(option, choice?.amount);
  return amount ? `${option.name} (${amount})` : option.name;
}

export function choiceProtein(choice: Partial<ChoiceFields>): number {
  if (choice.customName) return choice.customProtein ?? 0;
  const option = findOption(choice.optionKey ?? null);
  return option ? proteinOf(option, choice.amount) : 0;
}

export function findMeal(meal: Meal): MealDef {
  return MEALS.find((m) => m.meal === meal) ?? MEALS[0]!;
}

const OPTIONS = new Map(MEALS.flatMap((m) => m.dishes.flatMap((dish) => dish.versions.map((version) => [version.key, version] as const))));

function findOption(key: string | null): MealOption | undefined {
  return key ? OPTIONS.get(key) : undefined;
}

/** El plato por un lado y con qué va por el otro: "Eggs + toast + milk" → "Eggs" y "toast + milk". */
export function splitName(name: string): { main: string; sides: string | null } {
  const [main = name, ...sides] = name.split(" + ");
  return { main, sides: sides.length > 0 ? sides.join(" + ") : null };
}

/** Proteína de lo que se anotó en el día. */
export function proteinForDay(choices: Partial<ChoiceFields>[]): number {
  return choices.reduce((sum, c) => sum + choiceProtein(c), 0);
}

/** Los platos que se pueden comer: solo las variantes sin alimentos ocultos, y ninguno que se quede sin variantes. */
export function visibleDishes(def: MealDef, hiddenFoods: readonly string[]): Dish[] {
  return def.dishes.flatMap((dish) => {
    const [first, ...rest] = dish.versions.filter((version) => !version.foods.some((food) => hiddenFoods.includes(food)));
    return first ? [{ ...dish, versions: [first, ...rest] }] : [];
  });
}

/** La comida que corresponde según la hora (la última cuyo horario ya empezó). */
export function currentMeal(minuteOfDay: number): Meal {
  let current: Meal = "breakfast";
  for (const m of MEALS) if (minuteOfDay >= m.fromMinute) current = m.meal;
  return current;
}

/**
 * La comida que toca ahora según el horario del usuario: la de un bloque de comida que está en curso.
 * Devuelve `null` si ahora no hay ninguna y `undefined` si el horario no tiene bloques de comida
 * (en ese caso se usa la hora típica de cada comida).
 */
export function mealInSchedule(blocks: ReadonlyArray<{ start: number; end: number; meal?: Meal | undefined }>, minuteOfDay: number): Meal | null | undefined {
  const meals = blocks.filter((b) => b.meal);
  if (meals.length === 0) return undefined;
  return meals.find((b) => minuteOfDay >= b.start && minuteOfDay < b.end)?.meal ?? null;
}
