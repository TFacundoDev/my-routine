import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";
import { t, type PlainMessage } from "@/shared/i18n";
import { plain } from "@/shared/lib/text";

const mealSchema = z.enum(["breakfast", "lunch", "snack", "dinner", "dessert"]);
export type Meal = z.infer<typeof mealSchema>;

/** Alimentos que se pueden ocultar desde Ajustes ("no como esto"). */
export const FOODS = [
  { key: "eggs", label: t("Eggs") },
  { key: "milk", label: t("Milk") },
  { key: "yogurt", label: t("Yogurt") },
  { key: "cheese", label: t("Cheese") },
  { key: "ham", label: t("Ham") },
  { key: "oats", label: t("Oats") },
  { key: "peanut", label: t("Peanuts") },
  { key: "tuna", label: t("Tuna") },
  { key: "fish", label: t("Fish") },
  { key: "chicken", label: t("Chicken") },
  { key: "beef", label: t("Beef") },
  { key: "legumes", label: t("Beans & lentils") },
] as const;
type FoodKey = (typeof FOODS)[number]["key"];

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
  /** Proteína orientativa para esa comida. */
  target: number;
  tip: string;
  options: MealOption[];
}

const opt = (key: string, name: PlainMessage, protein: number, why: PlainMessage, foods: FoodKey[]): MealOption => ({ key, name: t(name), protein, why: t(why), foods });

/** Valores de proteína aproximados para una porción casera. */
export const MEALS: MealDef[] = [
  {
    meal: "breakfast",
    name: t("Breakfast"),
    fromMinute: 0,
    target: 30,
    tip: t("Start with protein and a drink: a glass of milk adds about 8 g."),
    options: [
      opt("b-eggs", "3 scrambled eggs + toast + milk with sugar", 33, "Complete protein to start the day", ["eggs", "milk"]),
      opt("b-omelette", "Ham and cheese omelette + latte", 34, "The option with the most protein", ["eggs", "ham", "cheese", "milk"]),
      opt("b-tostado", "Ham and cheese toastie + latte", 28, "Quick and filling", ["ham", "cheese", "milk"]),
      opt("b-oats", "Oatmeal with banana and peanuts + latte", 24, "Energy that lasts all morning", ["oats", "milk", "peanut"]),
      opt("b-cheese", "Cheese on toast + milk with sugar", 24, "No cooking", ["cheese", "milk"]),
      opt("b-yogurt", "Greek yogurt with granola and fruit + cocoa milk", 26, "Light, for hot days", ["yogurt", "milk"]),
      opt("b-pancakes", "Oat and egg pancakes + milk with sugar", 30, "Something sweet that still has protein", ["oats", "eggs", "milk"]),
      opt("b-shake", "Milk, oat and peanut smoothie", 22, "For days when you're not hungry", ["milk", "oats", "peanut"]),
    ],
  },
  {
    meal: "lunch",
    name: t("Lunch"),
    fromMinute: 12 * 60,
    target: 40,
    tip: t("Your plate: a palm of protein, a fist of carbs, and vegetables."),
    options: [
      opt("l-chicken-rice", "Chicken with rice", 40, "The classic for growing", ["chicken"]),
      opt("l-milanesa", "Milanesa with mashed potatoes", 35, "Protein and energy for the afternoon", ["beef", "eggs", "milk"]),
      opt("l-roast", "Roast beef with potatoes", 40, "Lots of protein and iron", ["beef"]),
      opt("l-pasta", "Pasta with meat sauce", 30, "Carbs to train later", ["beef"]),
      opt("l-fish", "Fish with rice or salad", 35, "Light protein", ["fish"]),
      opt("l-burger", "Homemade burger with salad", 30, "Easy to make", ["beef"]),
      opt("l-lentils", "Lentil stew", 25, "Plant protein and fiber", ["legumes", "beef"]),
      opt("l-tart", "Ham and cheese pie + salad", 22, "Good for leftovers", ["ham", "cheese", "eggs"]),
    ],
  },
  {
    meal: "snack",
    name: t("Snack"),
    fromMinute: 15 * 60,
    target: 30,
    tip: t("Always have a drink with it: milk, yogurt or a smoothie adds protein."),
    options: [
      opt("s-sandwich", "Ham and cheese sandwich + milk", 30, "Fuel for the afternoon", ["ham", "cheese", "milk"]),
      opt("s-chicken", "Chicken sandwich + milk with sugar", 36, "Use the chicken from lunch", ["chicken", "milk"]),
      opt("s-tuna", "Tuna with bread or crackers + drinkable yogurt", 34, "Lots of protein, light", ["tuna", "yogurt"]),
      opt("s-cheese-egg", "Cheese on toast with an egg + latte", 26, "Quick and savory", ["cheese", "eggs", "milk"]),
      opt("s-shake", "Milk, banana and peanut smoothie", 20, "Easy to take with you", ["milk", "peanut"]),
      opt("s-coffee", "Latte and cheese on toast", 18, "The usual snack, a bit better", ["milk", "cheese"]),
      opt("s-yogurt", "Drinkable yogurt with granola and fruit", 15, "Light; add an egg if you can", ["yogurt"]),
      opt("s-eggs", "2 boiled eggs, a piece of fruit and milk with sugar", 21, "Take it anywhere", ["eggs", "milk"]),
    ],
  },
  {
    meal: "dinner",
    name: t("Dinner"),
    fromMinute: 20 * 60,
    target: 35,
    tip: t("After training: protein to recover."),
    options: [
      opt("d-chicken", "Roast chicken with salad", 40, "Ideal after the gym", ["chicken"]),
      opt("d-beef", "Beef with stir-fried vegetables", 38, "Full recovery", ["beef"]),
      opt("d-milanesa", "Milanesa with salad", 33, "Always works", ["beef", "eggs"]),
      opt("d-pasta-chicken", "Pasta with chicken", 32, "Recharge for tomorrow", ["chicken"]),
      opt("d-rice-chicken", "Rice with chicken", 30, "One pot, and it goes a long way", ["chicken"]),
      opt("d-pizza", "Homemade pizza (3 slices)", 25, "A treat, with cheese", ["cheese", "milk"]),
      opt("d-empanadas", "Beef empanadas (3)", 24, "Quick when there's no time", ["beef", "eggs"]),
      opt("d-tortilla", "Potato omelette", 20, "Light for the evening", ["eggs"]),
    ],
  },
  {
    meal: "dessert",
    name: t("Dessert"),
    fromMinute: 21 * 60 + 30,
    target: 12,
    tip: t("Some protein before bed helps."),
    options: [
      opt("ds-yogurt", "Greek or drinkable yogurt", 12, "Slow protein for the night", ["yogurt"]),
      opt("ds-cheese", "Fresh cheese + sweet potato jam", 12, "The classic, adds calories", ["cheese"]),
      opt("ds-fruit-yogurt", "Fruit with yogurt", 10, "Fresh for summer", ["yogurt"]),
      opt("ds-cocoa", "Cocoa milk", 9, "Simple and high in calories", ["milk"]),
      opt("ds-rice", "Rice pudding", 8, "Sweet and homemade", ["milk"]),
      opt("ds-flan", "Flan or milk pudding", 8, "When you want something sweet", ["milk", "eggs"]),
    ],
  },
];

export const mealChoiceSchema = baseEntitySchema.extend({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  meal: mealSchema,
  optionKey: z.string().nullable(),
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
export type MealPick = { optionKey: string } | { customName: string; customProtein: number | null };

type ChoiceFields = Pick<MealChoice, "optionKey" | "customName" | "customProtein">;

export function hasChoice(choice: Partial<ChoiceFields> | undefined): boolean {
  return Boolean(choice?.optionKey || choice?.customName);
}

export function choiceName(choice: Partial<ChoiceFields> | undefined): string | null {
  if (!choice) return null;
  return choice.customName ?? findOption(choice.optionKey ?? null)?.name ?? null;
}

export function choiceProtein(choice: Partial<ChoiceFields>): number {
  if (choice.customName) return choice.customProtein ?? 0;
  return findOption(choice.optionKey ?? null)?.protein ?? 0;
}

export function findMeal(meal: Meal): MealDef {
  return MEALS.find((m) => m.meal === meal) ?? MEALS[0]!;
}

function findOption(key: string | null): MealOption | undefined {
  if (!key) return undefined;
  for (const m of MEALS) {
    const found = m.options.find((o) => o.key === key);
    if (found) return found;
  }
  return undefined;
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

export function visibleOptions(def: MealDef, hiddenFoods: readonly string[]): MealOption[] {
  return def.options.filter((o) => !o.foods.some((f) => hiddenFoods.includes(f)));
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
