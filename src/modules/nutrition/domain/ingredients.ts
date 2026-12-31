import { t, type PlainMessage } from "@/shared/i18n";
import type { FoodKey } from "./foods";

/** Medidas de la cocina, para tener idea de la cantidad sin balanza. */
const MEASURES = {
  unit: (amount: string, many: boolean) => (many ? t("{amount} units", { amount }) : t("{amount} unit", { amount })),
  slice: (amount: string, many: boolean) => (many ? t("{amount} slices", { amount }) : t("{amount} slice", { amount })),
  thin: (amount: string, many: boolean) => (many ? t("{amount} thin slices", { amount }) : t("{amount} thin slice", { amount })),
  glass: (amount: string, many: boolean) => (many ? t("{amount} glasses", { amount }) : t("{amount} glass", { amount })),
  cup: (amount: string, many: boolean) => (many ? t("{amount} cups", { amount }) : t("{amount} cup", { amount })),
  spoon: (amount: string, many: boolean) => (many ? t("{amount} tablespoons", { amount }) : t("{amount} tablespoon", { amount })),
  handful: (amount: string, many: boolean) => (many ? t("{amount} handfuls", { amount }) : t("{amount} handful", { amount })),
  palm: (amount: string, many: boolean) => (many ? t("{amount} palms", { amount }) : t("{amount} palm", { amount })),
  portion: (amount: string, many: boolean) => (many ? t("{amount} portions", { amount }) : t("{amount} portion", { amount })),
  pot: (amount: string, many: boolean) => (many ? t("{amount} pots", { amount }) : t("{amount} pot", { amount })),
  scoop: (amount: string, many: boolean) => (many ? t("{amount} scoops", { amount }) : t("{amount} scoop", { amount })),
  can: (amount: string, many: boolean) => (many ? t("{amount} cans", { amount }) : t("{amount} can", { amount })),
};

export type Measure = keyof typeof MEASURES;

/** "3 unidades", "1½ porciones" */
export const measured = (measure: Measure, amount: number): string => MEASURES[measure](formatAmount(amount), amount > 1);

interface Ingredient {
  name: string;
  measure: Measure;
  /** Cuánto pesa una medida (en ml si es líquido). */
  grams: number;
  /** Proteína cada 100 g, listo para comer. Valores aproximados de tablas de composición de alimentos. */
  protein: number;
  /** Con cuál se oculta desde Ajustes. */
  food?: FoodKey;
  liquid?: true;
}

const item = (name: PlainMessage, measure: Ingredient["measure"], grams: number, protein: number, more: Pick<Ingredient, "food" | "liquid"> = {}): Ingredient => ({
  name: t(name),
  measure,
  grams,
  protein,
  ...more,
});

export const INGREDIENTS = {
  egg: item("Egg", "unit", 50, 12.6, { food: "eggs" }),
  bread: item("Sliced bread", "slice", 28, 8.5),
  wholeBread: item("Wholemeal bread", "slice", 30, 10),
  roll: item("Bread roll", "unit", 50, 9),
  milk: item("Milk", "glass", 250, 3.2, { food: "milk", liquid: true }),
  latte: item("Latte", "cup", 250, 2.9, { food: "milk", liquid: true }),
  cocoaMilk: item("Cocoa milk", "glass", 250, 3.3, { food: "milk", liquid: true }),
  ham: item("Cooked ham", "thin", 20, 17, { food: "ham" }),
  cheese: item("Sliced cheese", "thin", 20, 25, { food: "cheese" }),
  creamCheese: item("Soft cheese", "portion", 40, 20, { food: "cheese" }),
  spread: item("Cream cheese", "spoon", 20, 7, { food: "cheese" }),
  mozzarella: item("Mozzarella", "portion", 40, 22, { food: "cheese" }),
  grated: item("Grated cheese", "spoon", 8, 33, { food: "cheese" }),
  ricotta: item("Ricotta", "spoon", 25, 11, { food: "cheese" }),
  oats: item("Oats", "spoon", 10, 13, { food: "oats" }),
  banana: item("Banana", "unit", 100, 1.1),
  peanuts: item("Peanuts", "handful", 30, 26, { food: "peanut" }),
  peanutButter: item("Peanut butter", "spoon", 15, 25, { food: "peanut" }),
  honey: item("Honey", "spoon", 20, 0.3),
  jam: item("Jam", "spoon", 20, 0.4),
  greek: item("Greek yogurt", "pot", 120, 6, { food: "yogurt" }),
  proteinYogurt: item("High-protein yogurt", "pot", 160, 9.5, { food: "yogurt" }),
  drinkYogurt: item("Drinkable yogurt", "glass", 250, 3, { food: "yogurt", liquid: true }),
  granola: item("Granola", "handful", 30, 10, { food: "oats" }),
  fruit: item("Fruit", "unit", 120, 0.7),
  powder: item("Protein powder", "scoop", 30, 78),
  chicken: item("Chicken breast", "palm", 100, 31, { food: "chicken" }),
  leg: item("Chicken leg and thigh", "unit", 150, 26, { food: "chicken" }),
  beef: item("Lean beef", "palm", 100, 27, { food: "beef" }),
  mince: item("Minced beef", "palm", 100, 26, { food: "beef" }),
  pork: item("Pork loin", "palm", 100, 27),
  milanesa: item("Beef milanesa", "unit", 120, 24, { food: "beef" }),
  chickenMilanesa: item("Chicken milanesa", "unit", 120, 23, { food: "chicken" }),
  soyMilanesa: item("Soy milanesa", "unit", 80, 14, { food: "legumes" }),
  patty: item("Burger patty", "unit", 100, 24, { food: "beef" }),
  chickenPatty: item("Chicken patty", "unit", 100, 20, { food: "chicken" }),
  hake: item("Hake fillet", "unit", 150, 19, { food: "fish" }),
  hakeMilanesa: item("Breaded hake", "unit", 110, 15, { food: "fish" }),
  tuna: item("Canned tuna, drained", "can", 120, 25, { food: "tuna" }),
  rice: item("Cooked rice", "cup", 160, 2.7),
  pasta: item("Cooked pasta", "cup", 140, 5.5),
  ravioli: item("Cooked ravioli", "cup", 150, 8),
  polenta: item("Cooked polenta", "cup", 200, 2),
  mash: item("Mashed potatoes", "cup", 200, 2, { food: "milk" }),
  squash: item("Mashed squash", "cup", 200, 1),
  potato: item("Potato", "unit", 150, 2),
  sweetPotato: item("Sweet potato", "unit", 150, 1.6),
  fries: item("French fries", "cup", 100, 3.4),
  salad: item("Lettuce and tomato", "cup", 80, 1),
  veg: item("Vegetables (pepper, onion, zucchini)", "cup", 120, 1.3),
  russian: item("Potato, carrot and pea salad", "cup", 150, 2.2, { food: "eggs" }),
  peas: item("Peas", "cup", 80, 5),
  onion: item("Onion", "unit", 100, 1.1),
  spinach: item("Cooked spinach or chard", "cup", 150, 2.8),
  corn: item("Creamed corn", "cup", 120, 2.5),
  sauce: item("Tomato sauce", "cup", 120, 1.5),
  cream: item("White sauce", "spoon", 30, 3.5, { food: "milk" }),
  lentils: item("Cooked lentils", "cup", 200, 9, { food: "legumes" }),
  chickpeas: item("Cooked chickpeas", "cup", 170, 8.9, { food: "legumes" }),
  beans: item("Cooked beans", "cup", 170, 8.7, { food: "legumes" }),
  chorizo: item("Dry chorizo", "portion", 30, 22),
  bun: item("Burger bun", "unit", 60, 9),
  pie: item("Pie crust", "portion", 40, 7),
  disc: item("Empanada pastry", "unit", 30, 7),
  dough: item("Pizza dough", "portion", 70, 8),
  crackers: item("Crackers", "unit", 8, 10),
  medialuna: item("Medialuna", "unit", 40, 8),
  batata: item("Sweet potato jam", "thin", 40, 0.5),
  quince: item("Quince jam", "thin", 40, 0.3),
  ddl: item("Dulce de leche", "spoon", 20, 6.5, { food: "milk" }),
  flan: item("Flan", "unit", 120, 5, { food: "eggs" }),
  pudding: item("Milk pudding", "pot", 110, 3.5, { food: "milk" }),
  iceCream: item("Ice cream", "portion", 70, 3.5, { food: "milk" }),
  wrap: item("Wheat tortilla", "unit", 40, 8),
  gnocchi: item("Cooked gnocchi", "cup", 150, 4.5),
  crepe: item("Crepe", "unit", 40, 6.5, { food: "eggs" }),
  ribs: item("Barbecued ribs", "palm", 100, 24, { food: "beef" }),
  freshChorizo: item("Grilled chorizo", "unit", 90, 18),
  sausage: item("Sausage", "unit", 40, 12),
  longBun: item("Hot dog bun", "unit", 45, 9),
  butter: item("Butter", "spoon", 12, 0.8, { food: "milk" }),
  sugar: item("Sugar", "spoon", 10, 0),
} satisfies Record<string, Ingredient>;
export type IngredientKey = keyof typeof INGREDIENTS;

/** Cuánto lleva un plato de cada ingrediente, en medidas. */
export type Recipe = Partial<Record<IngredientKey, number>>;

export interface Portion {
  key: IngredientKey;
  name: string;
  /** "2 rebanadas" */
  measure: string;
  /** "56 g" o "250 ml" */
  weight: string;
  protein: number;
}

const FRACTIONS = ["", "¼", "½", "¾"];

/** En cuartos, que es como se mide a ojo: 1.2 es "1¼". */
export function formatAmount(amount: number): string {
  const quarters = Math.max(1, Math.round(amount * 4));
  const whole = Math.floor(quarters / 4);
  return `${whole || ""}${FRACTIONS[quarters % 4]}`;
}

const entries = (recipe: Recipe) => (Object.keys(recipe) as IngredientKey[]).map((key) => ({ key, amount: recipe[key] ?? 0, ingredient: INGREDIENTS[key] as Ingredient }));

/** Lo que lleva un plato, listo para mostrar. */
export function portions(recipe: Recipe): Portion[] {
  return entries(recipe).map(({ key, amount, ingredient }) => ({
    key,
    name: ingredient.name,
    measure: measured(ingredient.measure, amount),
    weight: `${Math.round((amount * ingredient.grams) / 5) * 5} ${ingredient.liquid ? "ml" : "g"}`,
    protein: Math.round((amount * ingredient.grams * ingredient.protein) / 100),
  }));
}

/** La misma receta para comer más o menos que lo habitual. */
export const scaleRecipe = (recipe: Recipe, factor: number): Recipe => Object.fromEntries(entries(recipe).map(({ key, amount }) => [key, amount * factor]));

/** Lo que pesa la comida en el plato, sin contar lo que se toma. */
export const recipeGrams = (recipe: Recipe): number =>
  Math.round(entries(recipe).reduce((sum, { amount, ingredient }) => sum + (ingredient.liquid ? 0 : amount * ingredient.grams), 0) / 10) * 10;

export const recipeProtein = (recipe: Recipe): number =>
  Math.round(entries(recipe).reduce((sum, { amount, ingredient }) => sum + (amount * ingredient.grams * ingredient.protein) / 100, 0));

/** Los alimentos que tiene, de los que se pueden ocultar en Ajustes. */
export const recipeFoods = (recipe: Recipe): FoodKey[] => [...new Set(entries(recipe).flatMap(({ ingredient }) => ingredient.food ?? []))];
