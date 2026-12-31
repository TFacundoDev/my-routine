import { t, type PlainMessage } from "@/shared/i18n";
import type { FoodKey } from "./foods";
import { recipeFoods, recipeProtein, type IngredientKey, type Measure, type Recipe } from "./ingredients";

/** Una forma de hacer un plato: es lo que se elige y se guarda. Su dibujo es public/meals/<clave>.webp. */
export interface MealOption {
  key: string;
  name: string;
  recipe: Recipe;
  /** Gramos, calculados con lo que lleva. */
  protein: number;
  foods: FoodKey[];
  serving: Serving;
}

/** Cómo se cuenta un plato (empanadas, porciones) y cuántas son lo habitual: para esa cantidad es la receta. */
export interface Serving {
  measure: Measure;
  count: number;
  /** De a cuánto se suma o se resta. */
  step: number;
}
const PLATE: Serving = { measure: "portion", count: 1, step: 0.5 };
/** Lo que se come de a uno: no hay media empanada. */
const units = (measure: Measure, count: number): Serving => ({ measure, count, step: 1 });

export interface Dish {
  key: string;
  why: string;
  /** La primera es la de siempre; las demás son sus variantes. */
  versions: [MealOption, ...MealOption[]];
}

interface Change {
  without?: IngredientKey[];
  /** Lo que se suma, o la cantidad nueva de algo que ya estaba. */
  with?: Recipe;
  /** Cuántas unidades son lo habitual, si no son las mismas que las del plato. */
  count?: number;
}
type Version = [key: string, name: PlainMessage, change?: Change];

const option = (key: string, name: PlainMessage, recipe: Recipe, serving: Serving): MealOption => ({
  key,
  name: t(name),
  recipe,
  protein: recipeProtein(recipe),
  foods: recipeFoods(recipe),
  serving,
});

function dish(key: string, name: PlainMessage, why: PlainMessage, recipe: Recipe, versions: Version[], serving = PLATE): Dish {
  return {
    key,
    why: t(why),
    versions: [
      option(key, name, recipe, serving),
      ...versions.map(([version, versionName, change = {}]) => {
        const kept = Object.fromEntries(Object.entries(recipe).filter(([ingredient]) => !change.without?.includes(ingredient as IngredientKey)));
        return option(`${key}.${version}`, versionName, { ...kept, ...change.with }, { ...serving, count: change.count ?? serving.count });
      }),
    ],
  };
}

/** Las cantidades son para una porción casera de una persona. */
export const DISHES = {
  breakfast: [
    dish("b-eggs", "3 scrambled eggs + toast + milk with sugar", "Complete protein to start the day", { egg: 3, bread: 2, milk: 1, sugar: 1 }, [
      ["fried", "3 fried eggs + toast + milk"],
      ["cheese", "Scrambled eggs with cheese + toast + milk", { with: { creamCheese: 1 } }],
      ["fruit", "2 scrambled eggs + wholemeal toast + fruit", { without: ["bread", "milk", "sugar"], with: { egg: 2, wholeBread: 2, fruit: 1 } }],
    ]),
    dish("b-omelette", "Ham and cheese omelette + latte", "The option with the most protein", { egg: 3, ham: 1, cheese: 1, latte: 1 }, [
      ["veg", "Vegetable and cheese omelette + latte", { without: ["ham"], with: { veg: 0.5, cheese: 2 } }],
      ["spinach", "Spinach omelette + toast + latte", { without: ["ham"], with: { spinach: 0.5, bread: 2 } }],
      ["bread", "Omelette sandwich + latte", { with: { egg: 2, roll: 1 } }],
    ]),
    dish("b-tostado", "Ham and cheese toastie + latte", "Quick and filling", { bread: 4, ham: 2, cheese: 2, latte: 1 }, [
      ["egg", "Toastie with a fried egg + latte", { without: ["bread"], with: { bread: 3, egg: 1 } }],
      ["whole", "Wholemeal toastie with tomato + latte", { without: ["bread"], with: { wholeBread: 4, salad: 0.5 } }],
      ["chicken", "Chicken and cheese toastie + latte", { without: ["ham"], with: { chicken: 0.7 } }],
    ]),
    dish("b-oats", "Oatmeal with banana and peanuts + latte", "Energy that lasts all morning", { oats: 6, banana: 1, peanuts: 1, latte: 1 }, [
      ["cocoa", "Cocoa oatmeal with banana", { without: ["latte", "peanuts"], with: { cocoaMilk: 1, peanutButter: 1 } }],
      ["overnight", "Overnight oats with yogurt and fruit", { without: ["banana", "latte"], with: { greek: 1, fruit: 1 } }],
      ["protein", "Oatmeal with protein powder", { without: ["peanuts"], with: { powder: 1 } }],
    ]),
    dish("b-cheese", "Cheese on toast + milk with sugar", "No cooking", { bread: 3, creamCheese: 1.5, milk: 1, sugar: 1 }, [
      ["spread", "Cream cheese and jam toast + milk", { without: ["creamCheese"], with: { spread: 3, jam: 2 } }],
      ["ricotta", "Ricotta and honey toast + milk", { without: ["creamCheese"], with: { ricotta: 4, honey: 1 } }],
      ["medialunas", "2 ham and cheese medialunas + latte", { without: ["bread", "creamCheese", "milk", "sugar"], with: { medialuna: 2, ham: 2, cheese: 2, latte: 1 } }],
    ]),
    dish("b-yogurt", "Greek yogurt with granola and fruit + cocoa milk", "Light, for hot days", { greek: 2, granola: 1, fruit: 1, cocoaMilk: 1 }, [
      ["protein", "High-protein yogurt with granola and fruit", { without: ["greek", "cocoaMilk"], with: { proteinYogurt: 1 } }],
      ["peanut", "Greek yogurt with banana and peanut butter", { without: ["granola", "fruit", "cocoaMilk"], with: { banana: 1, peanutButter: 2 } }],
      ["drink", "Drinkable yogurt with granola + 2 boiled eggs", { without: ["greek", "fruit", "cocoaMilk"], with: { drinkYogurt: 1, egg: 2 } }],
    ]),
    dish("b-pancakes", "Oat and egg pancakes + milk with sugar", "Something sweet that still has protein", { oats: 5, egg: 2, banana: 1, milk: 1, sugar: 1 }, [
      ["ddl", "Pancakes with dulce de leche + milk", { with: { ddl: 2 } }],
      ["cheese", "Pancakes with cream cheese and fruit + milk", { without: ["banana"], with: { spread: 2, fruit: 1 } }],
      ["savory", "Savory pancakes with ham and cheese + milk", { without: ["banana"], with: { ham: 2, cheese: 1 } }],
    ]),
    dish("b-shake", "Milk, oat and peanut smoothie", "For days when you're not hungry", { milk: 1.5, oats: 3, peanuts: 0.7, banana: 1 }, [
      ["powder", "Smoothie with protein powder", { without: ["peanuts"], with: { powder: 1 } }],
      ["yogurt", "Yogurt and fruit smoothie", { without: ["milk", "peanuts", "banana"], with: { drinkYogurt: 1.5, fruit: 1 } }],
      ["cocoa", "Cocoa, banana and peanut butter smoothie", { without: ["milk", "peanuts"], with: { cocoaMilk: 1.5, peanutButter: 2 } }],
    ]),
  ],
  lunch: [
    dish("l-chicken-rice", "Chicken with rice", "The classic for growing", { chicken: 1.2, rice: 1.5, veg: 0.5 }, [
      ["leg", "Leg and thigh with rice", { without: ["chicken"], with: { leg: 1 } }],
      ["salad", "Rice, chicken and vegetable salad", { without: ["veg"], with: { rice: 1, salad: 1, peas: 0.5, egg: 1 } }],
      ["squash", "Chicken with mashed squash", { without: ["rice", "veg"], with: { squash: 1 } }],
    ]),
    dish("l-milanesa", "Milanesa with mashed potatoes", "Protein and energy for the afternoon", { milanesa: 1.2, mash: 1 }, [
      ["napolitana", "Milanesa napolitana with fries", { without: ["mash"], with: { milanesa: 1, ham: 1, mozzarella: 1, sauce: 0.5, fries: 1 } }],
      ["chicken", "Chicken milanesa with mashed potatoes", { without: ["milanesa"], with: { chickenMilanesa: 1.2 } }],
      ["sandwich", "Milanesa sandwich", { without: ["mash"], with: { milanesa: 1, roll: 1.5, salad: 0.5, cheese: 1 } }],
      ["soy", "Soy milanesas with mashed squash", { without: ["milanesa", "mash"], with: { soyMilanesa: 2, squash: 1, creamCheese: 1 } }],
      ["fries", "Milanesa with fries", { without: ["mash"], with: { fries: 1.5 } }],
      ["rice", "Milanesa with rice", { without: ["mash"], with: { rice: 1.2 } }],
    ]),
    dish("l-roast", "Roast beef with potatoes", "Lots of protein and iron", { beef: 1.4, potato: 1.5 }, [
      ["sweet", "Roast beef with sweet potato and squash", { without: ["potato"], with: { sweetPotato: 1, squash: 0.5 } }],
      ["pork", "Roast pork with potatoes", { without: ["beef"], with: { pork: 1.4 } }],
      ["grill", "Grilled steak with salad", { without: ["potato"], with: { beef: 1.5, salad: 2 } }],
    ]),
    dish("l-pasta", "Pasta with meat sauce", "Carbs to train later", { pasta: 1.8, mince: 0.6, sauce: 1, grated: 1 }, [
      ["ravioli", "Ravioli with meat sauce", { without: ["pasta"], with: { ravioli: 1.5 } }],
      ["polenta", "Polenta with meat sauce and cheese", { without: ["pasta"], with: { polenta: 1.5, mince: 0.8, creamCheese: 1 } }],
      ["tuna", "Pasta with tuna and tomato", { without: ["mince", "grated"], with: { tuna: 1 } }],
      ["lentil", "Pasta with lentil sauce", { without: ["mince"], with: { lentils: 0.7, grated: 2 } }],
      ["butter", "Pasta with butter and cheese", { without: ["mince", "sauce"], with: { butter: 1, grated: 3 } }],
    ]),
    dish("l-fish", "Fish with rice or salad", "Light protein", { hake: 1.1, rice: 1 }, [
      ["potato", "Hake with boiled potatoes", { without: ["rice"], with: { potato: 1.5 } }],
      ["milanesa", "Breaded hake with mashed potatoes", { without: ["hake", "rice"], with: { hakeMilanesa: 2, mash: 1 } }],
      ["tuna", "Tuna, rice and egg salad", { without: ["hake"], with: { tuna: 1, egg: 1, salad: 1 } }],
    ]),
    dish("l-burger", "Homemade burger with salad", "Easy to make", { patty: 1, bun: 1, salad: 1 }, [
      ["complete", "Burger with cheese, ham and egg", { with: { cheese: 1, ham: 1, egg: 1 } }],
      ["double", "Double burger with cheese", { with: { patty: 2, cheese: 2 } }],
      ["chicken", "Chicken burger with salad", { without: ["patty"], with: { chickenPatty: 1.5 } }],
      ["lentil", "Lentil burger with salad", { without: ["patty"], with: { lentils: 0.7, egg: 0.5, cheese: 1 } }],
    ]),
    dish("l-lentils", "Lentil stew", "Plant protein and fiber", { lentils: 1.3, chorizo: 0.5, potato: 0.5, veg: 0.5 }, [
      ["beef", "Lentil stew with beef", { without: ["chorizo"], with: { lentils: 1, beef: 0.7 } }],
      ["salad", "Lentil and egg salad", { without: ["chorizo", "potato", "veg"], with: { lentils: 1, egg: 2, salad: 1 } }],
      ["chickpea", "Chickpea stew", { without: ["lentils"], with: { chickpeas: 1.3 } }],
      ["beans", "Bean stew with chorizo", { without: ["lentils"], with: { beans: 1.3, chorizo: 1 } }],
    ]),
    dish("l-tart", "Ham and cheese pie + salad", "Good for leftovers", { pie: 2, ham: 1.5, mozzarella: 1, egg: 0.5, salad: 1 }, [
      ["pascualina", "Spinach and egg pie + salad", { without: ["ham", "mozzarella"], with: { spinach: 0.7, egg: 1.5, ricotta: 1 } }],
      ["chicken", "Chicken pie + salad", { without: ["ham"], with: { chicken: 0.6 } }],
      ["corn", "Corn pie + salad", { without: ["ham"], with: { corn: 0.7 } }],
      ["tuna", "Tuna pie + salad", { without: ["ham", "mozzarella"], with: { tuna: 0.7 } }],
      ["beef", "Beef pie + salad", { without: ["ham", "mozzarella"], with: { mince: 0.8, onion: 0.5 } }],
      ["zucchini", "Zucchini and cheese pie + salad", { without: ["ham"], with: { veg: 0.7, egg: 1, mozzarella: 1.2 } }],
      ["onion", "Cheese and onion pie + salad", { without: ["ham"], with: { onion: 1, mozzarella: 1.5 } }],
    ]),
    dish("l-shepherd", "Shepherd's pie", "Beef and mash in one dish", { mince: 1, mash: 1.2, egg: 0.5, onion: 0.5 }, [
      ["cheese", "Shepherd's pie with cheese on top", { with: { mozzarella: 0.7 } }],
      ["squash", "Squash shepherd's pie", { without: ["mash"], with: { squash: 1.2, mozzarella: 0.7 } }],
      ["lentil", "Lentil shepherd's pie", { without: ["mince"], with: { lentils: 1, mozzarella: 1 } }],
      ["chicken", "Chicken shepherd's pie", { without: ["mince"], with: { chicken: 0.9 } }],
    ]),
    dish("l-rice-stew", "Rice stew with beef", "One pot, warm and filling", { rice: 1.5, beef: 0.8, sauce: 0.5, veg: 0.5 }, [
      ["chicken", "Rice stew with chicken", { without: ["beef"], with: { chicken: 0.8 } }],
      ["chorizo", "Rice stew with chorizo and peas", { without: ["beef"], with: { chorizo: 1.5, peas: 0.5 } }],
      ["lentil", "Rice and lentil stew", { without: ["beef"], with: { rice: 1, lentils: 1 } }],
    ]),
    dish("l-noodle-stew", "Noodle stew with beef", "Energy that lasts all day", { pasta: 1.3, beef: 0.8, potato: 0.5, sauce: 0.5, veg: 0.5 }, [
      ["chicken", "Noodle stew with chicken", { without: ["beef"], with: { chicken: 0.8 } }],
      ["chorizo", "Noodle stew with chorizo", { without: ["beef"], with: { chorizo: 1.5 } }],
      ["mince", "Noodle stew with minced beef", { without: ["beef"], with: { mince: 0.8 } }],
    ]),
    dish("l-chicken-stew", "Stewed chicken with potatoes", "Homemade and cheap", { leg: 1, potato: 1, veg: 0.5, sauce: 0.5 }, [
      ["peas", "Stewed chicken with peas", { without: ["potato"], with: { potato: 0.5, peas: 1 } }],
      ["polenta", "Stewed chicken with polenta", { without: ["potato"], with: { polenta: 1.2 } }],
      ["cream", "Creamy chicken with potatoes", { without: ["leg", "sauce", "veg"], with: { chicken: 1.2, cream: 3 } }],
    ]),
    dish("l-locro", "Locro", "Hearty, for cold days", { corn: 1, beans: 0.5, pork: 0.5, chorizo: 0.5, squash: 0.4 }, [
      ["carbonada", "Beef, corn and squash stew", { without: ["beans", "pork", "chorizo"], with: { beef: 0.9, potato: 0.5, corn: 0.5 } }],
    ]),
    dish("l-gnocchi", "Gnocchi with tomato sauce and cheese", "A classic on the 29th", { gnocchi: 1.7, sauce: 1, grated: 2 }, [
      ["meat", "Gnocchi with meat sauce", { with: { mince: 0.6, grated: 1 } }],
      ["cream", "Gnocchi with white sauce and ham", { without: ["sauce"], with: { cream: 3, ham: 2 } }],
      ["chicken", "Gnocchi with chicken and tomato sauce", { with: { chicken: 0.7, grated: 1 } }],
    ]),
    dish("l-lasagna", "Beef lasagna", "Cook once, eat twice", { pasta: 1, mince: 0.7, mozzarella: 1, sauce: 0.5, cream: 2 }, [
      ["ham", "Ham and cheese lasagna", { without: ["mince"], with: { ham: 3, mozzarella: 1.5 } }],
      ["spinach", "Spinach and ricotta lasagna", { without: ["mince"], with: { spinach: 1, ricotta: 4 } }],
      ["chicken", "Chicken lasagna", { without: ["mince"], with: { chicken: 0.6 } }],
    ]),
    dish(
      "l-cannelloni",
      "Spinach and ricotta cannelloni",
      "Good for leftovers",
      { crepe: 3, spinach: 0.7, ricotta: 4, sauce: 0.5, cream: 2 },
      [
        ["beef", "Beef cannelloni", { without: ["ricotta", "spinach"], with: { mince: 0.8 } }],
        ["ham", "Ham and cheese cannelloni", { without: ["ricotta", "spinach"], with: { ham: 3, mozzarella: 1 } }],
        ["corn", "Corn cannelloni", { without: ["ricotta", "spinach"], with: { corn: 0.8, mozzarella: 1 } }],
      ],
      units("unit", 3),
    ),
    dish("l-asado", "Barbecued ribs with salad", "Sunday lunch", { ribs: 1.5, salad: 2 }, [
      ["mixed", "Barbecued ribs and chorizo with salad", { with: { ribs: 1, freshChorizo: 1 } }],
      ["choripan", "Choripán", { without: ["ribs", "salad"], with: { freshChorizo: 1, roll: 1.5, salad: 0.3 } }],
      ["matambre", "Flank steak with cheese and tomato", { without: ["ribs"], with: { beef: 1.3, mozzarella: 1, sauce: 0.3, salad: 1 } }],
      ["potato", "Barbecued ribs with potato salad", { without: ["salad"], with: { russian: 1 } }],
    ]),
    dish("l-meatballs", "Meatballs with mashed potatoes", "Easy to make and freeze", { mince: 1, egg: 0.3, sauce: 0.7, mash: 1 }, [
      ["rice", "Meatballs with rice", { without: ["mash"], with: { rice: 1.2 } }],
      ["pasta", "Meatballs with spaghetti", { without: ["mash"], with: { pasta: 1.3 } }],
      ["lentil", "Lentil meatballs with mashed potatoes", { without: ["mince"], with: { lentils: 1, egg: 0.7, grated: 2 } }],
    ]),
    dish("l-stuffed", "Stuffed zucchini with beef", "Lots of vegetables", { veg: 1.5, mince: 0.8, rice: 0.3, mozzarella: 0.7 }, [
      ["ham", "Stuffed zucchini with ham and cheese", { without: ["mince"], with: { ham: 2, mozzarella: 1.2, egg: 0.5 } }],
      ["pepper", "Stuffed peppers with beef and rice", { with: { rice: 0.6 } }],
      ["tuna", "Stuffed tomatoes with tuna and rice", { without: ["mince", "mozzarella"], with: { tuna: 0.8, rice: 0.7 } }],
    ]),
  ],
  snack: [
    dish("s-sandwich", "Ham and cheese sandwich + milk", "Fuel for the afternoon", { roll: 1.5, ham: 3, cheese: 2, milk: 1 }, [
      ["miga", "4 crustless sandwiches + milk", { without: ["roll"], with: { bread: 4 } }],
      ["egg", "Ham, cheese and egg sandwich + milk", { without: ["roll"], with: { roll: 1.5, ham: 2, cheese: 1, egg: 1 } }],
      ["medialunas", "2 ham and cheese medialunas + milk", { without: ["roll"], with: { medialuna: 2, ham: 2 } }],
    ]),
    dish("s-chicken", "Chicken sandwich + milk with sugar", "Use the chicken from lunch", { bread: 2, chicken: 0.7, salad: 0.5, milk: 1, sugar: 1 }, [
      ["cheese", "Hot chicken and cheese sandwich + milk", { without: ["salad"], with: { cheese: 1 } }],
      ["wrap", "Chicken wrap with vegetables + milk", { without: ["bread", "salad"], with: { wrap: 2, veg: 0.5 } }],
      ["milanesa", "Chicken milanesa sandwich + milk", { without: ["bread", "chicken"], with: { roll: 1, chickenMilanesa: 1 } }],
    ]),
    dish("s-tuna", "Tuna with bread or crackers + drinkable yogurt", "Lots of protein, light", { tuna: 0.8, bread: 2, drinkYogurt: 1 }, [
      ["crackers", "Tuna with crackers + drinkable yogurt", { without: ["bread"], with: { crackers: 6 } }],
      ["egg", "Tuna and egg sandwich", { without: ["drinkYogurt"], with: { egg: 1 } }],
      ["spread", "Tuna and cream cheese toast", { without: ["drinkYogurt"], with: { spread: 2, bread: 3 } }],
    ]),
    dish("s-cheese-egg", "Cheese on toast with an egg + latte", "Quick and savory", { bread: 2, creamCheese: 1, egg: 1, latte: 1 }, [
      ["two", "Toast with 2 eggs + latte", { without: ["creamCheese"], with: { egg: 2 } }],
      ["avocado", "Cream cheese, tomato and egg toast + latte", { without: ["creamCheese"], with: { spread: 2, salad: 0.5, egg: 2 } }],
    ]),
    dish("s-shake", "Milk, banana and peanut smoothie", "Easy to take with you", { milk: 1.5, banana: 1, peanuts: 1 }, [
      ["powder", "Banana smoothie with protein powder", { without: ["peanuts"], with: { powder: 1 } }],
      ["strawberry", "Strawberry yogurt smoothie", { without: ["milk", "banana", "peanuts"], with: { greek: 2, fruit: 1, milk: 0.5 } }],
      ["oats", "Banana and oat smoothie", { without: ["peanuts"], with: { oats: 4 } }],
    ]),
    dish("s-coffee", "Latte and cheese on toast", "The usual snack, a bit better", { latte: 1, bread: 2, creamCheese: 1 }, [
      ["ddl", "Latte and toast with cream cheese and dulce de leche", { without: ["creamCheese"], with: { spread: 2, ddl: 1 } }],
      ["medialunas", "Latte with 2 medialunas", { without: ["bread", "creamCheese"], with: { medialuna: 2 } }],
      ["mate", "Mate with crackers and cheese", { without: ["latte", "bread"], with: { crackers: 6, creamCheese: 1.5 } }],
    ]),
    dish("s-yogurt", "Drinkable yogurt with granola and fruit", "Light; add an egg if you can", { drinkYogurt: 1.2, granola: 1, fruit: 1 }, [
      ["greek", "Greek yogurt with fruit and honey", { without: ["drinkYogurt", "granola"], with: { greek: 2, honey: 0.5 } }],
      ["protein", "High-protein yogurt with fruit", { without: ["drinkYogurt", "granola"], with: { proteinYogurt: 1 } }],
      ["peanut", "Yogurt with granola and peanuts", { without: ["fruit"], with: { peanuts: 1 } }],
    ]),
    dish("s-eggs", "2 boiled eggs, a piece of fruit and milk with sugar", "Take it anywhere", { egg: 2, fruit: 1, milk: 1, sugar: 1 }, [
      ["three", "3 boiled eggs and fruit", { without: ["milk", "sugar"], with: { egg: 3 } }],
      ["toast", "Egg toast + milk", { without: ["fruit"], with: { bread: 2, spread: 1 } }],
    ]),
  ],
  dinner: [
    dish("d-chicken", "Roast chicken with salad", "Ideal after the gym", { leg: 1, salad: 2 }, [
      ["breast", "Grilled chicken breast with salad", { without: ["leg"], with: { chicken: 1.3 } }],
      ["russian", "Roast chicken with potato salad", { without: ["salad"], with: { russian: 1 } }],
      ["potato", "Roast chicken with potatoes and sweet potato", { without: ["salad"], with: { potato: 1, sweetPotato: 0.5 } }],
      ["stew", "Chicken stew with vegetables", { without: ["salad"], with: { veg: 1.5, potato: 0.5 } }],
    ]),
    dish("d-beef", "Beef with stir-fried vegetables", "Full recovery", { beef: 1.3, veg: 1.5 }, [
      ["rice", "Beef stir-fry with rice", { with: { rice: 1, beef: 1.2, veg: 1 } }],
      ["chicken", "Chicken and vegetable stir-fry", { without: ["beef"], with: { chicken: 1.2 } }],
      ["pork", "Pork stir-fry with vegetables", { without: ["beef"], with: { pork: 1.3 } }],
    ]),
    dish("d-milanesa", "Milanesa with salad", "Always works", { milanesa: 1.1, salad: 2 }, [
      ["chicken", "Chicken milanesa with salad", { without: ["milanesa"], with: { chickenMilanesa: 1.2 } }],
      ["napolitana", "Milanesa napolitana with salad", { with: { milanesa: 1, ham: 1, mozzarella: 1, sauce: 0.5 } }],
      ["horse", "Milanesa with fried eggs", { with: { milanesa: 1, egg: 2, salad: 1 } }],
      ["fish", "Breaded hake with salad", { without: ["milanesa"], with: { hakeMilanesa: 2 } }],
    ]),
    dish("d-pasta-chicken", "Pasta with chicken", "Recharge for tomorrow", { pasta: 1.5, chicken: 0.7 }, [
      ["cream", "Pasta with chicken and white sauce", { with: { cream: 3 } }],
      ["tomato", "Pasta with chicken and tomato sauce", { with: { sauce: 1, grated: 1 } }],
      ["veg", "Pasta with chicken and vegetables", { with: { pasta: 1, veg: 1, chicken: 0.9 } }],
    ]),
    dish("d-rice-chicken", "Rice with chicken", "One pot, and it goes a long way", { rice: 1.5, chicken: 0.7, peas: 0.5, veg: 0.5 }, [
      ["leg", "Rice with leg and thigh", { without: ["chicken"], with: { leg: 0.8 } }],
      ["egg", "Fried rice with chicken and egg", { without: ["peas"], with: { egg: 1 } }],
      ["tuna", "Rice with tuna and peas", { without: ["chicken"], with: { tuna: 0.8 } }],
    ]),
    dish(
      "d-pizza",
      "Homemade pizza",
      "A treat, with cheese",
      { dough: 2, mozzarella: 1.5, sauce: 0.3 },
      [
        ["ham", "Ham and pepper pizza", { with: { ham: 2 } }],
        ["fugazzeta", "Fugazzeta", { count: 2, without: ["sauce"], with: { mozzarella: 2, onion: 1 } }],
        ["tuna", "Tuna pizza", { with: { mozzarella: 1, tuna: 0.5 } }],
        ["napo", "Tomato and garlic pizza", { with: { salad: 0.5 } }],
        ["calabresa", "Pizza with chorizo", { with: { mozzarella: 1.2, chorizo: 1 } }],
        ["rucula", "Pizza with ham and arugula", { with: { ham: 2, salad: 0.3 } }],
        ["egg", "Pizza with ham and egg", { with: { ham: 1, egg: 1 } }],
      ],
      units("portion", 3),
    ),
    dish(
      "d-empanadas",
      "Beef empanadas",
      "Quick when there's no time",
      { disc: 3, mince: 0.6, egg: 0.5, onion: 0.5 },
      [
        ["chicken", "Chicken empanadas", { without: ["mince"], with: { chicken: 0.6 } }],
        ["ham", "Ham and cheese empanadas", { without: ["mince", "egg", "onion"], with: { ham: 2, mozzarella: 1.2 } }],
        ["corn", "Corn empanadas", { without: ["mince", "egg"], with: { corn: 0.8, mozzarella: 0.7 } }],
        ["tuna", "Tuna empanadas", { without: ["mince"], with: { tuna: 0.7 } }],
        ["onion", "Cheese and onion empanadas", { without: ["mince", "egg"], with: { mozzarella: 1.5, onion: 0.7 } }],
        ["spinach", "Spinach and white sauce empanadas", { without: ["mince", "onion"], with: { spinach: 0.6, cream: 2, grated: 2 } }],
      ],
      units("unit", 3),
    ),
    dish("d-tortilla", "Potato omelette", "Light for the evening", { egg: 2.5, potato: 1.5, onion: 0.5 }, [
      ["spanish", "Potato omelette with chorizo", { with: { chorizo: 1 } }],
      ["spinach", "Spinach omelette", { without: ["potato"], with: { egg: 3, spinach: 1, grated: 2 } }],
      ["ham", "Potato omelette stuffed with ham and cheese", { with: { ham: 2, mozzarella: 0.7 } }],
    ]),
    dish("d-soup", "Chicken noodle soup", "Light and warm", { chicken: 0.7, pasta: 0.6, veg: 1 }, [
      ["squash", "Squash soup with cheese and toast", { without: ["chicken", "pasta", "veg"], with: { squash: 1.3, creamCheese: 1, bread: 2 } }],
      ["rice", "Vegetable soup with rice and egg", { without: ["chicken", "pasta"], with: { rice: 0.6, egg: 2 } }],
      ["lentil", "Lentil soup", { without: ["chicken", "pasta"], with: { lentils: 1, grated: 1 } }],
    ]),
    dish(
      "d-hotdog",
      "Hot dogs",
      "Once in a while",
      { sausage: 2, longBun: 2 },
      [
        ["cheese", "Hot dogs with ham and cheese", { with: { ham: 2, cheese: 2 } }],
        ["egg", "Hot dogs with egg, lettuce and tomato", { with: { egg: 1, salad: 0.5 } }],
      ],
      units("unit", 2),
    ),
    dish(
      "d-fajitas",
      "Beef fajitas",
      "With your hands, and lots of vegetables",
      { wrap: 2, beef: 1, veg: 1 },
      [
        ["chicken", "Chicken fajitas", { without: ["beef"], with: { chicken: 1 } }],
        ["beans", "Bean and cheese fajitas", { without: ["beef"], with: { beans: 0.7, mozzarella: 1, veg: 0.5 } }],
      ],
      units("unit", 2),
    ),
    dish("d-salad", "Chicken salad with egg", "Fresh and with protein", { chicken: 1, salad: 2, egg: 1, grated: 1 }, [
      ["tuna", "Tuna and egg salad", { without: ["chicken", "grated"], with: { tuna: 1 } }],
      ["chickpea", "Chickpea and cheese salad", { without: ["chicken", "grated"], with: { chickpeas: 0.7, creamCheese: 1 } }],
      ["ham", "Ham, cheese and egg salad", { without: ["chicken", "grated"], with: { ham: 2, cheese: 2, egg: 2 } }],
    ]),
    dish("d-scramble", "Scrambled eggs with zucchini", "Ready in 15 minutes", { egg: 3, veg: 1, cheese: 1, bread: 1 }, [
      ["gramajo", "Eggs with ham and fries", { without: ["veg", "cheese", "bread"], with: { ham: 2, fries: 1, peas: 0.5 } }],
      ["spinach", "Scrambled eggs with spinach", { without: ["veg"], with: { spinach: 1 } }],
    ]),
  ],
  dessert: [
    dish("ds-yogurt", "Greek or drinkable yogurt", "Slow protein for the night", { greek: 2 }, [
      ["protein", "High-protein yogurt", { without: ["greek"], with: { proteinYogurt: 1 } }],
      ["drink", "A glass of drinkable yogurt", { without: ["greek"], with: { drinkYogurt: 1 } }],
    ]),
    dish("ds-cheese", "Fresh cheese + sweet potato jam", "The classic, adds calories", { creamCheese: 1.5, batata: 1 }, [
      ["quince", "Fresh cheese + quince jam", { without: ["batata"], with: { quince: 1 } }],
      ["ricotta", "Ricotta with honey", { without: ["creamCheese", "batata"], with: { ricotta: 4, honey: 1 } }],
    ]),
    dish("ds-fruit-yogurt", "Fruit with yogurt", "Fresh for summer", { fruit: 1, greek: 1.5 }, [
      ["salad", "Fruit salad with yogurt", { without: ["greek"], with: { fruit: 1.5, drinkYogurt: 0.8 } }],
      ["banana", "Banana with dulce de leche and yogurt", { without: ["fruit"], with: { banana: 1, ddl: 1 } }],
    ]),
    dish("ds-cocoa", "Cocoa milk", "Simple and high in calories", { cocoaMilk: 1 }, [
      ["powder", "Cocoa milk with protein powder", { with: { powder: 0.7 } }],
      ["warm", "Warm milk with honey", { without: ["cocoaMilk"], with: { milk: 1, honey: 0.5 } }],
    ]),
    dish("ds-rice", "Rice pudding", "Sweet and homemade", { milk: 0.8, rice: 0.5 }, [["ddl", "Rice pudding with dulce de leche", { with: { ddl: 1 } }]]),
    dish("ds-flan", "Flan or milk pudding", "When you want something sweet", { flan: 1 }, [
      ["mixed", "Flan with dulce de leche", { with: { ddl: 1 } }],
      ["pudding", "Milk pudding", { without: ["flan"], with: { pudding: 1.5 } }],
      ["ice", "Ice cream (2 scoops)", { without: ["flan"], with: { iceCream: 2 } }],
    ]),
  ],
} satisfies Record<string, Dish[]>;

/** Para encontrar más rápido entre los platos de almuerzo y cena, que son muchos. */
export const DISH_GROUPS: ReadonlyArray<{ key: string; label: string; dishes: readonly string[] }> = [
  {
    key: "meat",
    label: t("Meat & chicken"),
    dishes: [
      "l-chicken-rice",
      "l-milanesa",
      "l-roast",
      "l-burger",
      "l-shepherd",
      "l-asado",
      "l-meatballs",
      "d-chicken",
      "d-beef",
      "d-milanesa",
      "d-rice-chicken",
      "d-hotdog",
      "d-fajitas",
    ],
  },
  { key: "dough", label: t("Pizza, pies & empanadas"), dishes: ["l-tart", "d-pizza", "d-empanadas"] },
  { key: "stew", label: t("Stews & soups"), dishes: ["l-lentils", "l-rice-stew", "l-noodle-stew", "l-chicken-stew", "l-locro", "d-soup"] },
  { key: "pasta", label: t("Pasta"), dishes: ["l-pasta", "l-gnocchi", "l-lasagna", "l-cannelloni", "d-pasta-chicken"] },
  { key: "light", label: t("Fish, eggs & vegetables"), dishes: ["l-fish", "l-stuffed", "d-tortilla", "d-salad", "d-scramble"] },
];
