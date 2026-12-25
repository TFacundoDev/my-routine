import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";
import { plain } from "@/shared/lib/text";

export const mealSchema = z.enum(["breakfast", "lunch", "snack", "dinner", "dessert"]);
export type Meal = z.infer<typeof mealSchema>;

/** Alimentos que se pueden ocultar desde Ajustes ("no como esto"). */
export const FOODS = [
  { key: "eggs", label: "Huevos" },
  { key: "milk", label: "Leche" },
  { key: "yogurt", label: "Yogur" },
  { key: "cheese", label: "Queso" },
  { key: "ham", label: "Jamón" },
  { key: "oats", label: "Avena" },
  { key: "peanut", label: "Maní" },
  { key: "tuna", label: "Atún" },
  { key: "fish", label: "Pescado" },
  { key: "chicken", label: "Pollo" },
  { key: "beef", label: "Carne vacuna" },
  { key: "legumes", label: "Legumbres" },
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
  /** Proteína orientativa para esa comida. */
  target: number;
  tip: string;
  options: MealOption[];
}

const opt = (key: string, name: string, protein: number, why: string, foods: FoodKey[]): MealOption => ({ key, name, protein, why, foods });

/** Valores de proteína aproximados para una porción casera. */
export const MEALS: MealDef[] = [
  {
    meal: "breakfast",
    name: "Desayuno",
    fromMinute: 0,
    target: 30,
    tip: "Arrancá con proteína y algo para tomar: un vaso de leche suma unos 8 g.",
    options: [
      opt("b-eggs", "3 huevos revueltos + tostadas + leche con azúcar", 33, "Proteína completa para arrancar", ["eggs", "milk"]),
      opt("b-omelette", "Omelette de jamón y queso + café con leche", 34, "La opción con más proteína", ["eggs", "ham", "cheese", "milk"]),
      opt("b-tostado", "Tostado de jamón y queso + café con leche", 28, "Rápido y rinde", ["ham", "cheese", "milk"]),
      opt("b-oats", "Avena con leche, banana y maní + café con leche", 24, "Energía que dura toda la mañana", ["oats", "milk", "peanut"]),
      opt("b-cheese", "Tostadas con queso + leche con azúcar", 24, "Sin cocinar", ["cheese", "milk"]),
      opt("b-yogurt", "Yogur griego con granola y fruta + leche con cacao", 26, "Liviano para días calurosos", ["yogurt", "milk"]),
      opt("b-pancakes", "Panqueques de avena y huevo + leche con azúcar", 30, "Algo dulce sin perder proteína", ["oats", "eggs", "milk"]),
      opt("b-shake", "Licuado de leche, avena y maní", 22, "Para días sin hambre", ["milk", "oats", "peanut"]),
    ],
  },
  {
    meal: "lunch",
    name: "Almuerzo",
    fromMinute: 12 * 60,
    target: 40,
    tip: "Plato guía: una palma de proteína, un puño de carbohidrato y verdura.",
    options: [
      opt("l-chicken-rice", "Pollo con arroz", 40, "El clásico para crecer", ["chicken"]),
      opt("l-milanesa", "Milanesa con puré", 35, "Proteína y energía para la tarde", ["beef", "eggs", "milk"]),
      opt("l-roast", "Carne al horno con papas", 40, "Mucha proteína y hierro", ["beef"]),
      opt("l-pasta", "Fideos con tuco y carne", 30, "Carbohidratos para entrenar después", ["beef"]),
      opt("l-fish", "Pescado con arroz o ensalada", 35, "Proteína liviana", ["fish"]),
      opt("l-burger", "Hamburguesa casera con ensalada", 30, "Fácil de hacer", ["beef"]),
      opt("l-lentils", "Guiso de lentejas", 25, "Proteína vegetal y fibra", ["legumes", "beef"]),
      opt("l-tart", "Tarta de jamón y queso + ensalada", 22, "Si sobró de la noche", ["ham", "cheese", "eggs"]),
    ],
  },
  {
    meal: "snack",
    name: "Merienda",
    fromMinute: 15 * 60,
    target: 30,
    tip: "Siempre con algo para tomar: leche, yogur o un licuado suman proteína.",
    options: [
      opt("s-sandwich", "Sándwich de jamón y queso + leche", 30, "Llegás cargado a la tarde de trabajo", ["ham", "cheese", "milk"]),
      opt("s-chicken", "Sándwich de pollo + leche con azúcar", 36, "Aprovechá el pollo del almuerzo", ["chicken", "milk"]),
      opt("s-tuna", "Atún con pan o galletas + yogur bebible", 34, "Mucha proteína, liviano", ["tuna", "yogurt"]),
      opt("s-cheese-egg", "Tostadas con queso y un huevo + café con leche", 26, "Rápido y salado", ["cheese", "eggs", "milk"]),
      opt("s-shake", "Licuado de leche, banana y maní", 20, "Fácil de llevar", ["milk", "peanut"]),
      opt("s-coffee", "Café con leche y tostadas con queso", 18, "La merienda de siempre, un poco mejor", ["milk", "cheese"]),
      opt("s-yogurt", "Yogur bebible con granola y fruta", 15, "Liviano; sumale un huevo si podés", ["yogurt"]),
      opt("s-eggs", "2 huevos duros, una fruta y leche con azúcar", 21, "Para llevar a cualquier lado", ["eggs", "milk"]),
    ],
  },
  {
    meal: "dinner",
    name: "Cena",
    fromMinute: 20 * 60,
    target: 35,
    tip: "Después de entrenar: proteína para recuperar.",
    options: [
      opt("d-chicken", "Pollo al horno con ensalada", 40, "Ideal después del gym", ["chicken"]),
      opt("d-beef", "Carne con verduras salteadas", 38, "Recuperación completa", ["beef"]),
      opt("d-milanesa", "Milanesa con ensalada", 33, "Siempre funciona", ["beef", "eggs"]),
      opt("d-pasta-chicken", "Fideos con pollo", 32, "Recarga para el día siguiente", ["chicken"]),
      opt("d-rice-chicken", "Arroz con pollo", 30, "Plato único y rendidor", ["chicken"]),
      opt("d-pizza", "Pizza casera (3 porciones)", 25, "El gustito, con queso", ["cheese", "milk"]),
      opt("d-empanadas", "Empanadas de carne (3)", 24, "Rápido si no hay tiempo", ["beef", "eggs"]),
      opt("d-tortilla", "Tortilla de papas", 20, "Liviana para la noche", ["eggs"]),
    ],
  },
  {
    meal: "dessert",
    name: "Postre",
    fromMinute: 21 * 60 + 30,
    target: 12,
    tip: "Algo con proteína antes de dormir suma.",
    options: [
      opt("ds-yogurt", "Yogur griego o bebible", 12, "Proteína lenta para la noche", ["yogurt"]),
      opt("ds-cheese", "Queso fresco + dulce de batata", 12, "El clásico, suma calorías", ["cheese"]),
      opt("ds-fruit-yogurt", "Fruta con yogur", 10, "Fresco para el verano", ["yogurt"]),
      opt("ds-cocoa", "Leche con cacao", 9, "Simple y calórico", ["milk"]),
      opt("ds-rice", "Arroz con leche", 8, "Dulce y casero", ["milk"]),
      opt("ds-flan", "Flan o postre de leche", 8, "Si querés algo dulce", ["milk", "eggs"]),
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

/** Qué comida es un bloque del horario según su nombre ("Cena y postre" cuenta como cena). */
export function mealFromTitle(title: string): Meal | null {
  const t = title.toLowerCase();
  if (t.includes("desayuno")) return "breakfast";
  if (t.includes("almuerzo")) return "lunch";
  if (t.includes("merienda")) return "snack";
  if (t.includes("cena")) return "dinner";
  if (t.includes("postre")) return "dessert";
  return null;
}

export function findMeal(meal: Meal): MealDef {
  return MEALS.find((m) => m.meal === meal) ?? MEALS[0]!;
}

export function findOption(key: string | null): MealOption | undefined {
  if (!key) return undefined;
  for (const m of MEALS) {
    const found = m.options.find((o) => o.key === key);
    if (found) return found;
  }
  return undefined;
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
