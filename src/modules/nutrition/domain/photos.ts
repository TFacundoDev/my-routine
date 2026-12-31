/**
 * Fotos reales de Wikimedia Commons, con su autor y licencia. No se guardan en el proyecto: el servidor las achica y las
 * pasa a WebP la primera vez que alguien las ve, y quedan guardadas para usar sin conexión.
 */
const FILES = {
  eggs: ["e/e4", "Scrambled eggs on toast - Joe's Cafe 2024-04-14.jpg", "Andy Li", "CC0"],
  omelette: ["e/ed", "Omelette-Plate.jpg", "MaedaAkihiko", "CC BY-SA 4.0"],
  tostado: ["9/94", "Merienda en Antico Rosario 2021.jpg", "ElGuruCesar", "CC BY-SA 4.0"],
  oats: ["9/9c", "Banana oatmeal 2.jpg", "Shisma", "CC BY 4.0"],
  "cheese-toast": ["e/eb", "Pauline's cheese on toast.png", "Fortuna Imperatrix Mundi", "CC BY-SA 4.0"],
  granola: ["9/94", "Granola, yogurt, fruit. (16696981528).jpg", "Arnold Gatilao", "CC BY 2.0"],
  pancakes: ["f/f3", "Pancakes, Ehrenbach.jpg", "Gerda Arendt", "CC BY-SA 4.0"],
  smoothie: ["2/27", "La Receta de Cocina Uruguay - licuado-de-palta-y-banana-low.jpg", "Artigas Pessio", "CC BY-SA 4.0"],
  "chicken-rice": ["4/47", "Liat Portal for Foodie Disorder - Grilled chicken with rice and vegetables.jpg", "HaJunkiyada", "CC BY-SA 4.0"],
  "milanesa-pure": ["5/58", "Milanesa con puré de papas.jpg", "Horacio Cambeiro", "CC BY-SA 4.0"],
  napolitana: ["9/96", "Milanesa napolitana con papas fritas rodajas de tomate y orégano.jpg", "viajescangrejo", "CC BY 2.0"],
  roast: ["5/50", "Roast beef in lemon juice and oregano with potatoes.jpg", "Kgbo", "CC BY-SA 4.0"],
  bolognese: ["2/22", "Tallarines argentinos en salsa de carne.jpg", "Horacio Cambeiro", "CC BY 3.0"],
  ravioles: ["4/47", "Ravioles de carne y espinaca con salsa.jpg", "Horacio Cambeiro", "CC BY-SA 4.0"],
  polenta: ["e/ee", "Polenta con tuco de carne y queso rallado reggianito espolvoreado sobre la salsa.jpg", "Horacio Cambeiro", "CC BY-SA 3.0"],
  fish: ["f/f3", "Filetdemerluza-ju2016.jpg", "Ezarate", "CC BY-SA 4.0"],
  burger: ["9/9f", "Hamburguesa casera argentina.jpg", "Horacio Cambeiro", "CC BY-SA 4.0"],
  lentils: ["0/01", "Guiso de lentejas argentino con chorizo.jpg", "Horacio Cambeiro", "CC BY-SA 3.0"],
  tart: ["7/78", "Tarta argentina de jamón y queso cortada en porciones (Argentina).png", "Horacio Cambeiro", "CC BY-SA 3.0"],
  "pastel-papa": ["1/13", "Pastel de papas casero argentino en fuente de horno.jpg", "Horacio Cambeiro", "CC BY-SA 3.0"],
  sandwich: ["b/bc", "Tapas de jamón y queso.jpg", "Juan Fernández", "CC BY-SA 2.0"],
  "chicken-sandwich": ["0/0a", "Chicken sandwich.jpg", "Tmannya", "CC BY-SA 3.0"],
  tuna: ["6/6c", "Tuna salad sandwich (1).jpg", "jeffreyw", "CC BY 2.0"],
  "egg-toast": ["4/40", "Scrambled eggs on toast - Floral Cafe 2026-02-25.jpg", "Andy Li", "CC0"],
  coffee: ["6/6d", "Desayuno tradicional argentino con café con leche y tostadas en El Árbol Real de Puerto Iguazú.jpg", "Horacio Cambeiro", "CC BY-SA 3.0"],
  medialunas: ["c/ca", "Café con leche y medialunas en un Café Martínez.jpg", "Just a Man", "CC BY 4.0"],
  "fruit-yogurt": ["d/d1", "Yogurt fruit bowl.jpg", "Jumbocombo0811", "CC BY-SA 4.0"],
  "boiled-eggs": ["e/ee", "Boiled Eggs and Tomato slices meal.jpg", "MmaBaggio", "CC BY-SA 4.0"],
  "roast-chicken": ["2/2a", "Pollo al horno acompañado de Savora y ensalada rusa, servido en plato individual.jpg", "Horacio Cambeiro", "CC BY 4.0"],
  "stir-fry": ["9/98", "2016-08-20 Stir fried beef slices with celery in a Beijing Restaurant anagoria.jpg", "Anagoria", "CC BY 3.0"],
  "milanesa-salad": ["e/e7", "Milanesas argentinas con ensalada rusa.jpg", "Horacio Cambeiro", "CC BY-SA 3.0"],
  "pasta-chicken": ["6/6b", "Sedani with chicken cubes.jpg", "E4024", "CC BY-SA 4.0"],
  pizza: ["1/1b", "Pizza argentina de muzzarella con orégano y aceitunas verdes.jpg", "Horacio Cambeiro", "CC BY-SA 3.0"],
  fugazzeta: ["8/87", "Fugazzetta en Pizzería Guerrin, Buenos Aires.jpg", "Aleposta", "CC BY-SA 3.0"],
  empanadas: ["4/41", "Empanadas argentinas de carne fritas.png", "Horacio Cambeiro", "CC BY-SA 3.0"],
  tortilla: ["8/80", "Porciones de tortilla de papas argentina servidas en platos.jpg", "Horacio Cambeiro", "CC BY-SA 3.0"],
  vigilante: ["f/f7", "Queso y dulce de batata, postre tradicional argentino.jpg", "Horacio Cambeiro", "CC BY-SA 3.0"],
  yogurt: ["6/61", "Blueberry Almond Yogurt Bowl.jpg", "Sannidhishetty", "CC BY-SA 4.0"],
  cocoa: ["7/7d", "New chocolate milk.JPG", "Sugar Bear", "CC0"],
  "rice-pudding": ["f/fc", "Arroz con leche espolvoreado con canela molida.jpg", "Juan Emilio Prades Bel", "CC BY-SA 4.0"],
  flan: ["4/43", "Homemade Flan.jpg", "Cary Bass", "CC BY-SA 2.5"],
  "rice-with-chicken": ["3/39", "Arroz-con-Pollo.jpg", "Kobako", "CC BY-SA 2.5"],
} as const satisfies Record<string, readonly [folder: string, file: string, author: string, license: string]>;
export type PhotoKey = keyof typeof FILES;

export interface Photo {
  src: string;
  /** Quién la sacó y con qué licencia: hay que mostrarlo junto a la foto. */
  credit: string;
  page: string;
}

/** Commons solo entrega ciertos anchos, y nunca uno mayor al original. */
const SMALL_ORIGINAL: PhotoKey = "granola";

export function photo(key: PhotoKey): Photo {
  const [folder, file, author, license] = FILES[key];
  const name = encodeURIComponent(file.replaceAll(" ", "_"));
  return {
    src: `https://upload.wikimedia.org/wikipedia/commons/thumb/${folder}/${name}/${key === SMALL_ORIGINAL ? 500 : 960}px-${name}`,
    credit: `${author}, ${license}`,
    page: `https://commons.wikimedia.org/wiki/File:${name}`,
  };
}
