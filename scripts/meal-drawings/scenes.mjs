import * as f from "./food.mjs";

/* Cómo se arma la mesa: el plato y lo que lo acompaña. */
const side = (cloth, food, drink) => f.cloth(cloth) + f.plate(320, 312, 258) + food + drink;
const full = (cloth, food) => f.cloth(cloth) + f.plate(400, 300, 274) + food + f.fork(64, 300, -2) + f.knife(742, 300, 2);
const latte = () => f.cup(676, 170);
const milk = () => f.glass(690, 160, undefined, undefined, 82);
const cocoa = () => f.glass(690, 160, "#a8745a", "#8a5a42", 82);
const yogurtDrink = () => f.glass(690, 160, "#f9d3d6", "#e8b3b9", 82);
const onBoard = (cloth, food) => f.cloth(cloth) + f.board(400, 300, 690, 520) + food;
const inBowl = (cloth, base, dark, food, more = "") =>
  f.cloth(cloth) +
  f.bowl(360, 305, 250, `<rect width="800" height="600" fill="${dark}"/><circle cx="352" cy="296" r="214" fill="${base}"/>` + food) +
  (more || f.spoon(715, 300, 8));
const cream = ["#fffaf0", "#eadfcb"];
const pizza = (top) => onBoard("red", f.pizza(400, 300, 244, top));
const cheesePizza = () => f.mozzarellaTop(400, 300, 244);
const pie = (colors, more) => full("green", f.salad(560, 330, 78, 110) + f.pieSlice(330, 285, 24, colors, more, 1.25));
const sandwichWithDrink = (cloth, layers, kind, drink, w = 330) => side(cloth, f.cutSandwich(318, 232, -7, layers, w, kind) + f.cutSandwich(322, 398, 4, layers, w, kind), drink);
const smoothie = (cloth, color, dark, more) => f.cloth(cloth) + more + f.tallGlass(400, 335, color, dark);
const empanadas = (peek) => onBoard("blue", f.empanada(250, 220, -18, 1.2) + f.empanada(545, 240, 14, 1.2) + f.empanada(390, 435, -4, 1.2) + peek);
const toasts = (topping, kind) => f.toast(212, 222, -14, topping(), 1.26, kind) + f.toast(422, 218, 9, topping(), 1.26, kind) + f.toast(314, 428, -3, topping(), 1.26, kind);
const two = (topping, kind) => f.toast(222, 300, -10, topping(), 1.45, kind) + f.toast(424, 318, 8, topping(), 1.45, kind);
const oatBowl = (cloth, base, dark, more, extra) => inBowl(cloth, base, dark, f.oatFlakes(150, 360, 300, 210, 210) + more, extra);
const mold = (cloth, top, inside, filling = f.ground(210, 478, 385, 172, 78)) => {
  const dish = (w, h, color) => `<rect x="${400 - w / 2}" y="${300 - h / 2}" width="${w}" height="${h}" rx="46" fill="${color}"/>`;
  return (
    f.cloth(cloth) +
    `<g filter="url(#shadow)">${dish(640, 440, "#f7f2e8")}</g>` +
    dish(590, 390, "#d9cfbd") +
    dish(580, 380, inside) +
    filling +
    `<path d="M118 118H682V300C600 330 560 270 470 310C400 340 370 300 300 340C300 420 330 470 260 482L118 482Z" fill="${top[1]}" transform="translate(3 7)"/><path d="M118 118H682V300C600 330 560 270 470 310C400 340 370 300 300 340C300 420 330 470 260 482L118 482Z" fill="${top[0]}"/>` +
    f.browned(34, 380, 210, 240, 80)
  );
};

/** Un plato hondo con caldo, que se come con cuchara. */
const potStew = (cloth, broth, food) => f.cloth(cloth) + f.plate(370, 305, 280) + f.bowl(370, 300, 222, `<rect width="800" height="600" fill="${broth}"/>` + food) + f.spoon(722, 300, 6);
const chopVeg = (n = 8) => f.stirVeg(370, 300, 165, 165, n);
const stewRice = () => f.rice(370, 300, 196, 196, ["#fbe3b4", "#f3d391"], "#d89a4c", 330);
const parsley = () => f.herbs(26, 370, 300, 160, 160);
const lasagnaPlate = (fill, dark, more = "") => full("red", f.tomatoSauce(400, 372, 226, 96) + f.lasagna(390, 300, fill, dark, 1.12) + more);
const three = (fill, sauce) => full("green", [175, 300, 425].map((y, i) => f.cannelloni(400, y, i * 4 - 4, fill, 1.12)).join("") + sauce + f.gratedCheese(40, 400, 300, 92, 150));
const ragu = () => f.tomatoSauce(400, 300, 74, 190) + f.whiteSauce(396, 300, 34, 150);
const inTwos = (cloth, draw) => f.cloth(cloth) + f.board(400, 300, 690, 520) + draw(210) + draw(395);
const balls = (colors) => [[285, 215], [385, 190], [250, 315], [350, 300], [290, 405], [395, 390]].map(([x, y]) => f.meatball(x, y, 46, colors)).join("");
const LENTIL_BALL = ["#96653a", "#663f1f", "#b98952"];
const vegCups = (skin, fill, top) => full("green", [[285, 205], [500, 215], [290, 400], [505, 395]].map(([x, y]) => f.stuffed(x, y, skin, fill, top, 0.98)).join(""));
const ZUCCHINI = ["#6f9a43", "#456b24", "#e6efb8"];
const saladBowl = (food) => f.cloth("green") + f.bowl(360, 305, 250, `<rect width="800" height="600" fill="#cfc3a4"/><circle cx="352" cy="296" r="214" fill="#efe6cf"/>` + f.lettuceBed(360, 300, 190) + f.scatterTomato(6, 360, 300, 165, 165) + food) + f.fork(715, 300, 6);
const eggs = (n = 3) => [[270, 235, -20], [445, 250, 24], [345, 410, 4], [450, 385, 50]].slice(0, n).map(([x, y, r]) => f.boiledEgg(x, y, r, 1.05)).join("");
const fajitas = (food) => full("mustard", [205, 405].map((y, i) => f.wrap(350, y, i * 14 - 8, 1.4)).join("") + f.at(195, -5, 0, food));

/** Un dibujo por cada variante de cada plato, con su misma clave. */
export const SCENES = {
  /* Desayuno */
  "b-eggs": () => side("mustard", f.toast(215, 205, -24) + f.toast(320, 170, 4) + f.scrambled(335, 385, 165, 105), milk()),
  "b-eggs.fried": () =>
    side("mustard", f.toast(215, 185, -20) + f.toast(330, 160, 6) + f.friedEgg(210, 385, 1.15) + f.friedEgg(345, 410, 1.15) + f.friedEgg(430, 300, 1.15), milk()),
  "b-eggs.cheese": () => side("mustard", f.toast(215, 195, -24) + f.toast(322, 162, 4) + f.scrambled(335, 385, 165, 105, f.strings(26, 335, 380, 130, 76)), milk()),
  "b-eggs.fruit": () => side("mustard", f.toast(225, 235, -16, "", 1.2, "whole") + f.scrambled(235, 400, 118, 82) + f.fruits(430, 320, 66, 100), f.apple(690, 180, 1.1)),
  "b-omelette": () => side("mustard", f.omelette(320, 330, -8, f.filling(["#efa49b", "#fbd876"]), 1.25) + f.basil(320, 330, 0, 0.9), latte()),
  "b-omelette.veg": () => side("mustard", f.omelette(320, 320, -8, f.filling(["#e05a45", "#8fb552", "#fbd876"]), 1.25) + f.stirVeg(320, 450, 110, 34, 7), latte()),
  "b-omelette.spinach": () => side("mustard", f.toast(320, 165, 8, "", 1.1) + f.omelette(320, 400, -4, f.filling(["#5f8a36", "#729c45", "#4f7a2d"]), 1.2), latte()),
  "b-omelette.bread": () =>
    sandwichWithDrink(
      "mustard",
      [
        ["omelette", 30],
        ["cheese", 12],
        ["ham", 12],
      ],
      "roll",
      latte(),
    ),
  "b-tostado": () =>
    side(
      "mustard",
      f.cutSandwich(
        320,
        200,
        -8,
        [
          ["ham", 15],
          ["cheese", 16],
        ],
        290,
        "toasted",
      ) +
        f.cutSandwich(
          318,
          315,
          3,
          [
            ["ham", 15],
            ["cheese", 16],
          ],
          300,
          "toasted",
        ) +
        f.cutSandwich(
          325,
          430,
          -5,
          [
            ["ham", 15],
            ["cheese", 16],
          ],
          290,
          "toasted",
        ),
      latte(),
    ),
  "b-tostado.egg": () =>
    side(
      "mustard",
      f.cutSandwich(
        310,
        180,
        -6,
        [
          ["ham", 15],
          ["cheese", 16],
        ],
        300,
        "toasted",
      ) +
        f.cutSandwich(
          330,
          295,
          4,
          [
            ["ham", 15],
            ["cheese", 16],
          ],
          300,
          "toasted",
        ) +
        f.friedEgg(320, 430, 1.5),
      latte(),
    ),
  "b-tostado.whole": () =>
    side(
      "mustard",
      f.cutSandwich(
        320,
        195,
        -8,
        [
          ["ham", 13],
          ["tomato", 12],
          ["cheese", 14],
        ],
        290,
        "whole",
      ) +
        f.cutSandwich(
          318,
          315,
          3,
          [
            ["ham", 13],
            ["tomato", 12],
            ["cheese", 14],
          ],
          300,
          "whole",
        ) +
        f.cutSandwich(
          325,
          435,
          -5,
          [
            ["ham", 13],
            ["tomato", 12],
            ["cheese", 14],
          ],
          290,
          "whole",
        ),
      latte(),
    ),
  "b-tostado.chicken": () =>
    side(
      "mustard",
      f.cutSandwich(
        318,
        232,
        -7,
        [
          ["chicken", 34],
          ["cheese", 18],
        ],
        330,
        "toasted",
      ) +
        f.cutSandwich(
          322,
          398,
          4,
          [
            ["chicken", 34],
            ["cheese", 18],
          ],
          330,
          "toasted",
        ),
      latte(),
    ),
  "b-oats": () => oatBowl("blue", "#ecd5a8", "#c9a870", f.fan(7, 270, 230) + f.peanuts(24, 430, 370, 95, 80), latte()),
  "b-oats.cocoa": () => oatBowl("blue", "#a87552", "#7f543a", f.fan(8, 280, 240) + f.peanutButter(430, 380, 74, 56)),
  "b-oats.overnight": () => oatBowl("blue", "#f7e9ca", "#d9c295", f.whiteSauce(300, 330, 120, 100) + f.fruits(410, 270, 105, 95)),
  "b-oats.protein": () => oatBowl("blue", "#f0dbb2", "#ccac78", f.fan(7, 300, 250) + f.powder(440, 370), latte()),
  "b-cheese": () =>
    side(
      "mustard",
      toasts(() => f.meltedCheese()),
      milk(),
    ),
  "b-cheese.spread": () =>
    side(
      "mustard",
      toasts(() => f.spreadCheese() + f.jam()),
      milk(),
    ),
  "b-cheese.ricotta": () =>
    side(
      "mustard",
      toasts(() => f.ricottaPile(0, 0, 46) + f.honey(0, 0, 34)),
      milk(),
    ),
  "b-cheese.medialunas": () => side("mustard", f.medialuna(300, 215, -10, 1.55, f.peek()) + f.medialuna(340, 420, 8, 1.55, f.peek()), latte()),
  "b-yogurt": () => inBowl("pink", ...cream, f.granola(70, 270, 320, 110, 130) + f.fruits(440, 300, 90, 130), cocoa()),
  "b-yogurt.protein": () => inBowl("pink", ...cream, f.swirl(360, 300, 150, "#f1e6d2") + f.granola(52, 270, 380, 110, 80) + f.fruits(420, 235, 100, 80)),
  "b-yogurt.peanut": () => inBowl("pink", ...cream, f.fan(8, 300, 230) + f.peanutButter(420, 380, 92, 60) + f.peanuts(9, 300, 400, 70, 40)),
  "b-yogurt.drink": () =>
    f.cloth("pink") +
    f.plate(290, 320, 235) +
    f.granola(80, 290, 260, 130, 80) +
    f.boiledEgg(225, 420, -16, 1.35) +
    f.boiledEgg(355, 425, 14, 1.35) +
    f.tallGlass(640, 340, "#f9d3d6", "#e8b3b9"),
  "b-pancakes": () => side("mustard", f.stack(320, 312, 172) + f.fan(5, 290, 270) + f.honey(320, 330, 92), milk()),
  "b-pancakes.ddl": () => side("mustard", f.stack(320, 312, 172) + f.drizzle(320, 306, 118, 46, "#9c5a28", 20) + f.drizzle(318, 302, 112, 42, "#c07c40", 9), milk()),
  "b-pancakes.cheese": () => side("mustard", f.stack(320, 312, 172) + f.whiteSauce(320, 305, 96, 80) + f.fruits(322, 300, 66, 54), milk()),
  "b-pancakes.savory": () => side("mustard", f.stack(320, 312, 172) + f.at(320, 308, 8, f.hamFold(-40, 0) + f.hamFold(44, 18) + f.meltedCheese(150, 110)), milk()),
  "b-shake": () => smoothie("green", "#ecd9b0", "#d3bb88", f.banana(175, 420, -24, 1.1) + f.peanuts(18, 620, 440, 80, 60) + f.oatFlakes(22, 630, 200, 80, 70)),
  "b-shake.powder": () => smoothie("green", "#f4e6cc", "#dcc8a2", f.banana(175, 420, -24, 1.1) + f.powder(630, 340, 1.4)),
  "b-shake.yogurt": () => smoothie("green", "#f5b7c0", "#df919d", f.fruits(165, 380, 90, 110) + f.fruits(640, 380, 85, 110)),
  "b-shake.cocoa": () => smoothie("green", "#a8745a", "#875740", f.banana(175, 420, -24, 1.1) + f.peanutButter(630, 390, 96, 66)),

  /* Almuerzo */
  "l-chicken-rice": () => full("red", f.rice(520, 300, 116, 146) + f.grilled(300, 290, -72, undefined, undefined, undefined, 1.35) + f.stirVeg(400, 480, 105, 36, 7)),
  "l-chicken-rice.leg": () => full("red", f.rice(520, 300, 118, 150) + f.chickenLeg(295, 300, -66, 1.3) + f.peas(18, 510, 190, 70, 34)),
  "l-chicken-rice.salad": () =>
    inBowl(
      "red",
      "#fbf5e6",
      "#d9cfb8",
      f.rice(360, 300, 200, 200, undefined, undefined, 360) +
        f.stirMeat(360, 300, 170, 170, ...f.CHICKEN, 14) +
        f.peas(30, 360, 300, 180, 180) +
        f.scatterTomato(6, 360, 300, 150, 150) +
        f.boiledEgg(290, 240, -20, 0.95) +
        f.boiledEgg(430, 370, 30, 0.95),
      f.fork(715, 300, 6),
    ),
  "l-chicken-rice.squash": () => full("red", f.mash(520, 305, 118, 142, f.SQUASH) + f.grilled(300, 295, -72, undefined, undefined, undefined, 1.38) + f.basil(505, 285)),
  "l-milanesa": () => full("red", f.milanesa(300, 300, -72, 1.3) + f.mash(520, 315, 112, 140) + f.lemon(420, 120, 20, 0.95)),
  "l-milanesa.napolitana": () => full("red", f.fries(545, 330, 78, 128) + f.milanesa(325, 290, -20, 1.42, f.napolitanaTop())),
  "l-milanesa.chicken": () => full("red", f.milanesa(290, 220, -14, 0.98) + f.milanesa(300, 390, 12, 0.98) + f.mash(525, 310, 104, 140) + f.lemon(520, 130, 14, 0.85)),
  "l-milanesa.sandwich": () =>
    onBoard(
      "red",
      f.cutSandwich(
        390,
        195,
        -5,
        [
          ["lettuce", 16],
          ["tomato", 16],
          ["milanesa", 34],
          ["cheese", 14],
        ],
        440,
        "roll",
      ) +
        f.cutSandwich(
          410,
          405,
          4,
          [
            ["lettuce", 16],
            ["tomato", 16],
            ["milanesa", 34],
            ["cheese", 14],
          ],
          440,
          "roll",
        ),
    ),
  "l-milanesa.soy": () =>
    full("red", f.milanesa(290, 215, -10, 0.92, f.meltedCheese(130, 76)) + f.milanesa(300, 385, 10, 0.92, f.meltedCheese(130, 76)) + f.mash(522, 310, 106, 142, f.SQUASH)),
  "l-roast": () => full("red", f.potatoes(16, 500, 380, 130, 100) + f.roastSlices(330, 235, -12, 4) + f.basil(480, 330, 0, 1)),
  "l-roast.sweet": () => full("red", f.sweetPotatoes(9, 520, 350, 95, 120) + f.mash(330, 430, 105, 66, f.SQUASH) + f.roastSlices(320, 235, -12, 4)),
  "l-roast.pork": () => full("red", f.potatoes(15, 505, 370, 120, 105) + f.roastSlices(325, 240, -10, 4, ["#e8bfa4", "#f3d6c1", "#b9764f"]) + f.basil(480, 320)),
  "l-roast.grill": () => full("red", f.salad(535, 310, 84, 120) + f.steak(295, 300, -70, 1.3)),
  "l-pasta": () => full("green", f.spaghetti(400, 300, 200, 186) + f.meatSauce(400, 290, 126, 104) + f.gratedCheese(46, 400, 285, 96, 74) + f.basil(420, 268, 20, 1.1)),
  "l-pasta.ravioli": () => full("green", f.ravioli(13, 400, 300, 160, 150) + f.meatSauce(400, 295, 108, 84) + f.gratedCheese(38, 400, 290, 84, 62)),
  "l-pasta.polenta": () => full("green", f.mash(400, 300, 200, 180, ["#fbd35b", "#dca82f", "#f5c744"]) + f.meatSauce(400, 290, 126, 104) + f.gratedCheese(50, 400, 285, 100, 78)),
  "l-pasta.tuna": () => full("green", f.spaghetti(400, 300, 200, 186) + f.tomatoSauce(400, 295, 118, 96) + f.tunaFlakes(20, 400, 290, 92, 72) + f.basil(430, 262, 20, 1)),
  "l-pasta.lentil": () =>
    full("green", f.spaghetti(400, 300, 200, 186) + f.tomatoSauce(400, 295, 124, 102) + f.lentils(80, 400, 292, 104, 84) + f.gratedCheese(28, 400, 285, 86, 66)),
  "l-fish": () => full("blue", f.rice(540, 310, 92, 130) + f.fishFillet(300, 300, -64, 1.25) + f.lemon(430, 120, 10, 0.95)),
  "l-fish.potato": () => full("blue", f.potatoes(12, 530, 320, 92, 125) + f.fishFillet(295, 300, -64, 1.25) + f.lemon(420, 120, 10, 0.95)),
  "l-fish.milanesa": () => full("blue", f.milanesa(285, 220, -8, 0.92) + f.milanesa(300, 385, 8, 0.92) + f.mash(522, 320, 102, 136) + f.lemon(470, 135, 16, 0.95)),
  "l-fish.tuna": () =>
    inBowl(
      "blue",
      "#fbf5e6",
      "#d9cfb8",
      f.rice(360, 300, 200, 200, undefined, undefined, 340) +
        f.salad(250, 380, 70, 60) +
        f.tunaFlakes(26, 420, 250, 100, 90) +
        f.boiledEgg(300, 220, -20, 1) +
        f.boiledEgg(450, 385, 25, 1),
      f.fork(715, 300, 6),
    ),
  "l-burger": () => full("red", f.salad(560, 330, 64, 110) + f.burger(320, 300, 1.2, ["lettuce", "tomato", "patty"])),
  "l-burger.complete": () => full("red", f.fries(585, 330, 44, 110, 22) + f.burger(320, 300, 1.2, ["lettuce", "ham", "egg", "cheese", "patty"])),
  "l-burger.double": () => full("red", f.fries(585, 330, 44, 110, 22) + f.burger(320, 300, 1.2, ["cheese", "patty", "cheese", "patty"])),
  "l-burger.chicken": () => full("red", f.salad(560, 330, 64, 110) + f.burger(320, 300, 1.2, ["lettuce", "tomato", "chicken"])),
  "l-burger.lentil": () => full("red", f.salad(560, 330, 64, 110) + f.burger(320, 300, 1.2, ["lettuce", "cheese", "lentil"])),
  "l-lentils": () =>
    f.cloth("green") +
    f.plate(370, 305, 280) +
    f.stew(
      370,
      300,
      222,
      "#8a5230",
      ["#b5793f", "#9f6832", "#c58d55"],
      "#663a1a",
      10,
      f.carrots(9, 370, 300, 150, 150) + f.sausageSlices(9, 370, 300, 140, 140) + f.basil(370, 290, 0, 0.9),
    ) +
    f.spoon(722, 300, 6),
  "l-lentils.beef": () =>
    f.cloth("green") +
    f.plate(370, 305, 280) +
    f.stew(
      370,
      300,
      222,
      "#8a5230",
      ["#b5793f", "#9f6832", "#c58d55"],
      "#663a1a",
      10,
      f.carrots(8, 370, 300, 150, 150) + f.stirMeat(370, 300, 140, 140, undefined, undefined, 11),
    ) +
    f.spoon(722, 300, 6),
  "l-lentils.salad": () =>
    inBowl(
      "green",
      "#efe6cf",
      "#cfc3a4",
      f.lettuceBed(360, 300, 190) +
        f.lentils(230, 360, 300, 160, 160) +
        f.scatterTomato(5, 360, 300, 140, 140) +
        f.boiledEgg(280, 240, -20, 1.05) +
        f.boiledEgg(440, 250, 24, 1.05) +
        f.boiledEgg(350, 400, 4, 1.05),
      f.fork(715, 300, 6),
    ),
  "l-lentils.chickpea": () =>
    f.cloth("green") +
    f.plate(370, 305, 280) +
    f.stew(
      370,
      300,
      222,
      "#c9672f",
      ["#f3d190", "#e8bf74", "#f8dea8"],
      "#b98a43",
      16,
      f.carrots(7, 370, 300, 150, 150) + f.sausageSlices(6, 370, 300, 130, 130) + f.basil(370, 290, 0, 0.9),
    ) +
    f.spoon(722, 300, 6),
  "l-lentils.beans": () =>
    f.cloth("green") +
    f.plate(370, 305, 280) +
    f.stew(370, 300, 222, "#b4552f", ["#fbf0dc", "#f1e1c2"], "#cbb088", 17, f.sausageSlices(12, 370, 300, 150, 150) + f.basil(370, 290, 0, 0.9)) +
    f.spoon(722, 300, 6),
  "l-tart": () => pie(["#fdeebb", "#efa49b", "#e6857d", "#f7d572"], ""),
  "l-tart.pascualina": () => pie(["#6f9a43", "#4f7a2d", "#8fb55c", "#f4ecd2"], f.at(-12, -28, -8, f.boiledEgg(0, 0, 0, 0.86)) + f.at(10, 78, 12, f.boiledEgg(0, 0, 0, 0.6))),
  "l-tart.chicken": () => pie(["#fdeebb", "#e5b777", "#efcb95", "#d9a45c"], ""),
  "l-tart.corn": () => pie(["#fbe08d", "#f6c638", "#fbd550", "#fff0bd"], f.corn(40, 0, -10, 74, 110)),
  "l-tart.tuna": () => pie(["#f6dcc0", "#d9b195", "#e05a45", "#f8ebd8"], ""),
  "l-shepherd": () => mold("red", ["#fbe3a0", "#dcb35a"], "#7a4128"),
  "l-shepherd.cheese": () => mold("red", ["#fdeebb", "#e2bd6b"], "#7a4128") + f.browned(30, 390, 215, 230, 80),
  "l-shepherd.squash": () => mold("red", ["#f3ab49", "#cf7a22"], "#7a4128"),
  "l-shepherd.lentil": () => mold("red", ["#fbe3a0", "#dcb35a"], "#8a5230") + f.lentils(54, 490, 395, 150, 50),

  /* Merienda */
  "s-sandwich": () =>
    sandwichWithDrink(
      "blue",
      [
        ["ham", 22],
        ["cheese", 20],
      ],
      "roll",
      milk(),
    ),
  "s-sandwich.miga": () =>
    side(
      "blue",
      [
        [205, 195],
        [428, 215],
        [215, 400],
        [438, 420],
      ]
        .map(([x, y], i) => f.miga(x, y, i % 2 ? 7 : -6))
        .join(""),
      milk(),
    ),
  "s-sandwich.egg": () =>
    sandwichWithDrink(
      "blue",
      [
        ["ham", 16],
        ["egg", 24],
        ["cheese", 14],
      ],
      "roll",
      milk(),
    ),
  "s-sandwich.medialunas": () => side("blue", f.medialuna(300, 215, -10, 1.55, f.peek()) + f.medialuna(340, 420, 8, 1.55, f.peek()), milk()),
  "s-chicken": () =>
    sandwichWithDrink(
      "blue",
      [
        ["lettuce", 14],
        ["chicken", 36],
        ["tomato", 14],
      ],
      "white",
      milk(),
    ),
  "s-chicken.cheese": () =>
    sandwichWithDrink(
      "blue",
      [
        ["chicken", 36],
        ["cheese", 20],
      ],
      "toasted",
      milk(),
    ),
  "s-chicken.wrap": () => side("blue", f.wrap(305, 225, -8, 1.45) + f.wrap(325, 405, 6, 1.45), milk()),
  "s-chicken.milanesa": () =>
    sandwichWithDrink(
      "blue",
      [
        ["lettuce", 14],
        ["milanesa", 36],
        ["tomato", 14],
      ],
      "roll",
      milk(),
    ),
  "s-tuna": () =>
    sandwichWithDrink(
      "green",
      [
        ["lettuce", 14],
        ["tuna", 40],
      ],
      "white",
      yogurtDrink(),
    ),
  "s-tuna.crackers": () =>
    side(
      "green",
      [
        [190, 210],
        [320, 190],
        [450, 215],
        [195, 400],
        [325, 420],
        [455, 395],
      ]
        .map(([x, y], i) => f.at(x, y, 0, f.cracker(0, 0, i * 7 - 18, f.tunaFlakes(8, 0, 0, 24, 22)), 1.4))
        .join(""),
      yogurtDrink(),
    ),
  "s-tuna.egg": () =>
    onBoard(
      "green",
      f.cutSandwich(
        390,
        200,
        -5,
        [
          ["lettuce", 16],
          ["tuna", 36],
          ["egg", 26],
        ],
        410,
        "white",
      ) +
        f.cutSandwich(
          410,
          400,
          4,
          [
            ["lettuce", 16],
            ["tuna", 36],
            ["egg", 26],
          ],
          410,
          "white",
        ),
    ),
  "s-tuna.spread": () =>
    f.cloth("green") +
    f.plate(400, 300, 274) +
    f.at(
      80,
      -12,
      0,
      toasts(() => f.spreadCheese() + f.tunaFlakes(9, 0, 0, 34, 38) + f.basil(0, 14, 0, 0.45)),
    ),
  "s-cheese-egg": () => side("blue", f.toast(215, 275, -12, f.meltedCheese(), 1.35) + f.toast(420, 260, 8, f.meltedCheese(), 1.35) + f.friedEgg(325, 425, 1.4), latte()),
  "s-cheese-egg.two": () => side("blue", f.toast(222, 300, -10, f.friedEgg(0, 0, 0.88), 1.5) + f.toast(424, 318, 8, f.friedEgg(0, 0, 0.88), 1.5), latte()),
  "s-cheese-egg.avocado": () =>
    side(
      "blue",
      two(() => f.spreadCheese() + f.tomatoSlice(0, -26, 24) + f.boiledEgg(2, 26, 90, 0.5)),
      latte(),
    ),
  "s-shake": () => smoothie("pink", "#f1dfb5", "#d8c08a", f.banana(175, 420, -24, 1.1) + f.peanuts(26, 635, 390, 90, 90)),
  "s-shake.powder": () => smoothie("pink", "#f6ead2", "#dfcda8", f.banana(175, 420, -24, 1.1) + f.powder(635, 380, 1.4)),
  "s-shake.strawberry": () =>
    smoothie(
      "pink",
      "#f39aa6",
      "#dc7583",
      [
        [150, 330, -20],
        [215, 430, 30],
        [120, 470, 80],
        [630, 320, 24],
        [690, 430, -40],
        [600, 470, 70],
      ]
        .map(([x, y, r]) => f.strawberry(x, y, r, 1.9))
        .join(""),
    ),
  "s-shake.oats": () => smoothie("pink", "#ecd9b0", "#d3bb88", f.banana(175, 420, -24, 1.1) + f.oatFlakes(46, 635, 390, 95, 95)),
  "s-coffee": () =>
    side(
      "mustard",
      two(() => f.meltedCheese()),
      latte(),
    ),
  "s-coffee.ddl": () =>
    side(
      "mustard",
      two(() => f.spreadCheese() + f.drizzle(0, 0, 32, 26, "#9c5a28", 13)),
      latte(),
    ),
  "s-coffee.medialunas": () => side("mustard", f.medialuna(300, 215, -10, 1.55) + f.medialuna(340, 420, 8, 1.55), latte()),
  "s-coffee.mate": () =>
    f.cloth("mustard") +
    f.board(300, 320, 500, 440) +
    [
      [165, 220],
      [275, 205],
      [170, 335],
      [282, 325],
      [175, 450],
      [288, 445],
    ]
      .map(([x, y], i) => f.at(x, y, 0, f.cracker(0, 0, i * 8 - 20), 1.3))
      .join("") +
    f.brick(430, 330, -6, 120, 200, "#fdf3cf", "#e3cf94") +
    f.mate(672, 215),
  "s-yogurt": () => inBowl("pink", "#fbdadd", "#e8b6bc", f.granola(64, 280, 360, 120, 100) + f.fruits(430, 240, 100, 90)),
  "s-yogurt.greek": () => inBowl("pink", ...cream, f.fruits(360, 310, 150, 120) + f.honey(360, 300, 150)),
  "s-yogurt.protein": () => inBowl("pink", ...cream, f.swirl(360, 300, 150, "#f1e6d2") + f.fruits(360, 300, 90, 90)),
  "s-yogurt.peanut": () => inBowl("pink", "#fbdadd", "#e8b6bc", f.granola(64, 270, 300, 105, 140) + f.peanuts(26, 440, 300, 85, 140)),
  "s-eggs": () =>
    side(
      "green",
      f.boiledEgg(210, 235, -20, 1.6) + f.boiledEgg(330, 215, 8, 1.6) + f.boiledEgg(215, 400, 14, 1.6) + f.boiledEgg(335, 385, -10, 1.6) + f.apple(465, 320, 1.1),
      milk(),
    ),
  "s-eggs.three": () =>
    f.cloth("green") +
    f.plate(400, 300, 274) +
    [
      [260, 220, -20],
      [385, 185, 5],
      [510, 220, 20],
      [265, 385, 14],
      [390, 420, -6],
    ]
      .map(([x, y, r]) => f.boiledEgg(x, y, r, 1.5))
      .join("") +
    f.boiledEgg(395, 300, 90, 1.2) +
    f.apple(535, 375, 1.15),
  "s-eggs.toast": () =>
    side(
      "green",
      two(() => f.spreadCheese() + f.choppedEgg(0, 0, 44, 52)),
      milk(),
    ),

  /* Cena */
  "d-chicken": () => full("blue", f.salad(530, 310, 88, 130) + f.chickenLeg(290, 300, -66, 1.35)),
  "d-chicken.breast": () => full("blue", f.salad(530, 310, 88, 130) + f.grilled(292, 300, -72, undefined, undefined, undefined, 1.42)),
  "d-chicken.russian": () => full("blue", f.russianSalad(525, 315, 108, 140) + f.chickenLeg(285, 300, -66, 1.35)),
  "d-chicken.potato": () => full("blue", f.potatoes(9, 510, 240, 105, 80) + f.sweetPotatoes(7, 520, 400, 95, 62) + f.chickenLeg(285, 300, -66, 1.35)),
  "d-chicken.stew": () =>
    f.cloth("blue") +
    f.plate(370, 305, 280) +
    f.bowl(
      370,
      300,
      222,
      '<rect width="800" height="600" fill="#c8642f"/>' + f.stirVeg(370, 300, 160, 160, 12) + f.potatoes(6, 370, 300, 150, 150) + f.at(370, 295, 0, f.chickenLeg(0, 0, -20, 1)),
    ) +
    f.spoon(722, 300, 6),
  "d-beef": () => full("green", f.stirVeg(400, 300, 170, 160, 20) + f.stirMeat(400, 300, 150, 140)),
  "d-beef.rice": () => full("green", f.rice(530, 300, 108, 150) + f.stirVeg(300, 300, 95, 145, 13) + f.stirMeat(300, 300, 90, 130, undefined, undefined, 12)),
  "d-beef.chicken": () => full("green", f.stirVeg(400, 300, 170, 160, 20) + f.stirMeat(400, 300, 150, 140, ...f.CHICKEN)),
  "d-beef.pork": () => full("green", f.stirVeg(400, 300, 170, 160, 20) + f.stirMeat(400, 300, 150, 140, ...f.PORK)),
  "d-milanesa": () => full("red", f.salad(530, 320, 88, 130) + f.milanesa(290, 300, -72, 1.32) + f.lemon(400, 112, 10, 0.95)),
  "d-milanesa.chicken": () => full("red", f.salad(535, 320, 84, 130) + f.milanesa(290, 220, -14, 0.98) + f.milanesa(300, 390, 12, 0.98) + f.lemon(480, 130, 14, 0.85)),
  "d-milanesa.napolitana": () => full("red", f.salad(560, 340, 66, 118) + f.milanesa(325, 290, -20, 1.42, f.napolitanaTop())),
  "d-milanesa.horse": () => full("red", f.salad(575, 350, 48, 95) + f.milanesa(330, 300, -16, 1.45, f.friedEgg(-48, -4, 0.92) + f.friedEgg(52, 4, 0.92))),
  "d-milanesa.fish": () => full("blue", f.salad(535, 320, 84, 130) + f.milanesa(285, 220, -8, 0.92) + f.milanesa(300, 385, 8, 0.92) + f.lemon(470, 130, 14, 0.95)),
  "d-pasta-chicken": () => full("green", f.penne(38, 400, 300, 170, 158) + f.stirMeat(400, 300, 140, 128, ...f.CHICKEN, 13) + f.basil(400, 290, 0, 1)),
  "d-pasta-chicken.cream": () =>
    full("green", f.penne(38, 400, 300, 170, 158) + f.whiteSauce(400, 298, 130, 112) + f.stirMeat(400, 295, 105, 90, ...f.CHICKEN, 10) + f.basil(400, 285, 0, 1)),
  "d-pasta-chicken.tomato": () =>
    full("green", f.penne(38, 400, 300, 170, 158) + f.tomatoSauce(400, 298, 130, 112) + f.stirMeat(400, 295, 105, 90, ...f.CHICKEN, 10) + f.gratedCheese(30, 400, 290, 95, 80)),
  "d-pasta-chicken.veg": () => full("green", f.penne(28, 400, 300, 170, 158) + f.stirVeg(400, 300, 155, 145, 13) + f.stirMeat(400, 300, 140, 128, ...f.CHICKEN, 12)),
  "d-rice-chicken": () =>
    full(
      "mustard",
      f.rice(400, 300, 196, 182, ...f.YELLOW_RICE, 420) + f.peas(28, 400, 300, 170, 158) + f.stirVeg(400, 300, 150, 140, 5) + f.stirMeat(400, 300, 145, 132, ...f.CHICKEN, 13),
    ),
  "d-rice-chicken.leg": () =>
    full("mustard", f.rice(400, 300, 200, 186, ...f.YELLOW_RICE, 420) + f.peas(26, 400, 300, 175, 160) + f.stirVeg(400, 300, 160, 150, 5) + f.chickenLeg(385, 295, -24, 1.15)),
  "d-rice-chicken.egg": () =>
    full(
      "mustard",
      f.rice(400, 300, 196, 182, undefined, undefined, 400) +
        f.stirVeg(400, 300, 155, 145, 8) +
        f.stirMeat(400, 300, 145, 132, ...f.CHICKEN, 10) +
        f.scatterEgg(14, 400, 300, 150, 138),
    ),
  "d-rice-chicken.tuna": () =>
    full("mustard", f.rice(400, 300, 196, 182, undefined, undefined, 400) + f.peas(44, 400, 300, 175, 160) + f.tunaFlakes(26, 400, 300, 135, 122) + f.lemon(560, 160, 24, 0.9)),
  "d-pizza": () =>
    pizza(
      cheesePizza() +
        [
          [330, 210],
          [480, 230],
          [300, 340],
          [430, 390],
          [520, 340],
          [400, 290],
        ]
          .map(([x, y]) => f.olive(x, y))
          .join(""),
    ),
  "d-pizza.ham": () =>
    pizza(
      cheesePizza() +
        [
          [310, 215, 10],
          [470, 200, 60],
          [290, 370, 100],
          [420, 410, -20],
          [520, 330, 40],
          [395, 300, 75],
        ]
          .map(([x, y, r]) => f.at(x, y, r, f.hamFold(0, 0, 0.72)))
          .join("") +
        f.peppers(16, 400, 300, 160, 160),
    ),
  "d-pizza.fugazzeta": () => onBoard("red", f.pizza(400, 300, 244, f.mozzarellaTop(400, 300, 262) + f.onionTop(400, 300, 178, 90) + f.browned(22, 400, 300, 170, 170))),
  "d-pizza.tuna": () =>
    pizza(
      cheesePizza() +
        f.tunaFlakes(34, 400, 300, 160, 160) +
        f.onionTop(400, 300, 150, 14) +
        [
          [330, 230],
          [470, 260],
          [340, 380],
          [460, 390],
        ]
          .map(([x, y]) => f.olive(x, y))
          .join(""),
    ),
  "d-pizza.napo": () =>
    pizza(
      cheesePizza() +
        [
          [310, 215],
          [420, 190],
          [505, 270],
          [290, 330],
          [395, 300],
          [490, 380],
          [380, 415],
        ]
          .map(([x, y]) => f.tomatoSlice(x, y, 38))
          .join("") +
        f.herbs(60, 400, 300, 170, 170),
    ),
  "d-empanadas": () => empanadas(""),
  "d-empanadas.chicken": () =>
    onBoard("blue", f.empanada(250, 220, -18, 1.2) + f.empanada(545, 240, 14, 1.2) + f.openEmpanada(390, 430, -4, 1.2, ["#efcb95", "#e5b777", "#fff4df"])),
  "d-empanadas.ham": () => onBoard("blue", f.empanada(250, 220, -18, 1.2) + f.empanada(545, 240, 14, 1.2) + f.openEmpanada(390, 430, -4, 1.2, ["#fdeebb", "#efa49b", "#fff6d8"])),
  "d-empanadas.corn": () => onBoard("blue", f.empanada(250, 220, -18, 1.2) + f.empanada(545, 240, 14, 1.2) + f.openEmpanada(390, 430, -4, 1.2, ["#fbd550", "#f6c638", "#fdeebb"])),
  "d-empanadas.tuna": () => onBoard("blue", f.empanada(250, 220, -18, 1.2) + f.empanada(545, 240, 14, 1.2) + f.openEmpanada(390, 430, -4, 1.2, ["#ecd3bd", "#cfae92", "#e05a45"])),
  "d-tortilla": () => onBoard("mustard", f.potatoOmelette(370, 300, 225)),
  "d-tortilla.spanish": () => onBoard("mustard", f.potatoOmelette(370, 300, 225) + f.sausageSlices(8, 320, 300, 130, 150)),
  "d-tortilla.spinach": () => onBoard("mustard", f.potatoOmelette(370, 300, 225, "", ["#8aa644", "#5d7a26", ["#4f7a2d", "#6b9338", "#d9d27c"]])),
  "d-tortilla.ham": () => onBoard("mustard", f.potatoOmelette(370, 300, 225, f.hamCheeseCut(225))),

  /* Postre */
  "ds-yogurt": () =>
    inBowl(
      "pink",
      ...cream,
      f.swirl(360, 300, 165, "#eee2cd") +
        [
          [330, 250],
          [400, 330],
          [300, 350],
        ]
          .map(([x, y]) => f.blueberry(x, y, 17))
          .join(""),
    ),
  "ds-yogurt.protein": () =>
    inBowl(
      "pink",
      "#fbf0dc",
      "#e2d0ad",
      f.swirl(360, 300, 165, "#efdfbd") +
        [
          [320, 260, -20],
          [410, 300, 30],
          [330, 370, 70],
        ]
          .map(([x, y, r]) => f.strawberry(x, y, r, 1.5))
          .join(""),
    ),
  "ds-yogurt.drink": () =>
    f.cloth("pink") + f.strawberry(180, 420, -20, 2) + f.strawberry(250, 480, 40, 1.8) + f.strawberry(620, 450, 30, 2) + f.tallGlass(400, 335, "#f9d3d6", "#e8b3b9"),
  "ds-cheese": () => onBoard("green", f.brick(270, 300, -5, 230, 300, "#fdf5d8", "#e5d39c") + f.brick(550, 310, 4, 190, 300, "#d9832f", "#a85c18")),
  "ds-cheese.quince": () => onBoard("green", f.brick(270, 300, -5, 230, 300, "#fdf5d8", "#e5d39c") + f.brick(550, 310, 4, 190, 300, "#a8303a", "#741b25")),
  "ds-cheese.ricotta": () => f.cloth("green") + f.plate(400, 300, 262) + f.ricottaPile(400, 300, 165) + f.honey(400, 300, 130),
  "ds-fruit-yogurt": () => inBowl("pink", ...cream, f.fruits(360, 300, 165, 160) + f.fruits(360, 300, 80, 80)),
  "ds-fruit-yogurt.salad": () => inBowl("pink", "#fbdadd", "#e8b6bc", f.fruits(360, 300, 175, 175) + f.fruits(360, 300, 120, 120)),
  "ds-fruit-yogurt.banana": () =>
    inBowl("pink", ...cream, f.fan(9, 300, 240) + f.fan(6, 380, 400) + f.drizzle(360, 310, 140, 60, "#9c5a28", 15) + f.drizzle(358, 306, 134, 56, "#c07c40", 7)),
  "ds-cocoa": () => f.cloth("mustard") + f.cup(400, 300, "cocoa", 150),
  "ds-cocoa.powder": () => f.cloth("mustard") + f.powder(655, 420, 1.3) + f.cup(330, 290, "cocoa", 142),
  "ds-cocoa.warm": () => f.cloth("mustard") + f.cup(400, 300, "milk", 150) + f.honey(400, 300, 70),
  "ds-rice": () => inBowl("blue", ...cream, f.rice(360, 300, 212, 212, undefined, "#e6d9bd", 330) + f.cinnamon(360, 300, 130, 130)),
  "ds-rice.ddl": () =>
    inBowl("blue", ...cream, f.rice(360, 300, 212, 212, undefined, "#e6d9bd", 330) + f.drizzle(360, 305, 130, 62, "#9c5a28", 17) + f.drizzle(358, 301, 124, 58, "#c07c40", 8)),
  "ds-flan": () => f.cloth("pink") + f.plate(400, 340, 320) + f.flan(400, 330, 1.35),
  "ds-flan.mixed": () => f.cloth("pink") + f.plate(400, 340, 320) + f.flan(350, 330, 1.25) + f.quenelle(612, 400, "#b4703a", "#7f4a20"),
  "ds-flan.pudding": () => inBowl("pink", "#fbe9b7", "#dcc07c", f.swirl(360, 300, 165, "#f2d893") + f.cinnamon(360, 300, 70, 70)),
  "ds-flan.ice": () =>
    inBowl("pink", "#e8eef0", "#c3cfd3", f.scoop(285, 320, 118, "#c98a4e", "#99622c") + f.scoop(440, 290, 118, "#fbe9c0", "#dcbf85") + f.strawberry(365, 175, 0, 1.4)),

  /* Guisos */
  "l-rice-stew": () => potStew("red", "#c8642f", stewRice() + chopVeg() + f.stirMeat(370, 300, 150, 150, undefined, undefined, 12) + parsley()),
  "l-rice-stew.chicken": () => potStew("red", "#c8642f", stewRice() + chopVeg() + f.stirMeat(370, 300, 150, 150, ...f.CHICKEN, 13) + parsley()),
  "l-rice-stew.chorizo": () => potStew("red", "#c8642f", stewRice() + f.peas(44, 370, 300, 175, 175) + f.sausageSlices(13, 370, 300, 160, 160) + parsley()),
  "l-rice-stew.lentil": () => potStew("red", "#a65a2c", stewRice() + f.lentils(170, 370, 300, 185, 185) + f.carrots(9, 370, 300, 160, 160) + parsley()),
  "l-noodle-stew": () => potStew("red", "#c4552b", f.noodles(46, 370, 300, 185, 185) + f.carrots(6, 370, 300, 160, 160) + f.potatoes(5, 370, 300, 150, 150) + f.stirMeat(370, 300, 150, 150, undefined, undefined, 11)),
  "l-noodle-stew.chicken": () => potStew("red", "#c4552b", f.noodles(46, 370, 300, 185, 185) + f.carrots(6, 370, 300, 160, 160) + f.peas(16, 370, 300, 160, 160) + f.stirMeat(370, 300, 150, 150, ...f.CHICKEN, 12)),
  "l-noodle-stew.chorizo": () => potStew("red", "#c4552b", f.noodles(50, 370, 300, 185, 185) + f.potatoes(5, 370, 300, 150, 150) + f.sausageSlices(12, 370, 300, 160, 160) + parsley()),
  "l-noodle-stew.mince": () => potStew("red", "#c4552b", f.noodles(46, 370, 300, 185, 185) + f.ground(70, 370, 300, 165, 165) + f.carrots(6, 370, 300, 160, 160) + parsley()),
  "l-chicken-stew": () => potStew("mustard", "#cc6a30", f.potatoes(12, 370, 300, 175, 175) + f.carrots(7, 370, 300, 170, 170) + f.at(370, 295, 0, f.chickenLeg(0, 0, -20, 1.05))),
  "l-chicken-stew.peas": () => potStew("mustard", "#d98238", f.peas(90, 370, 300, 185, 185) + f.potatoes(6, 370, 300, 170, 170) + f.at(370, 295, 0, f.chickenLeg(0, 0, 24, 1.05))),
  "l-chicken-stew.polenta": () => full("mustard", f.mash(405, 305, 200, 180, ["#fbd35b", "#dca82f", "#f5c744"]) + f.tomatoSauce(400, 300, 130, 110) + f.stirVeg(400, 300, 130, 105, 5) + f.chickenLeg(385, 290, -24, 1.05)),
  "l-chicken-stew.cream": () => full("mustard", f.potatoes(13, 530, 330, 90, 130) + f.whiteSauce(300, 305, 138, 176) + f.grilled(300, 300, -72, undefined, undefined, undefined, 1.16) + f.herbs(30, 300, 300, 110, 150)),
  "l-locro": () => potStew("blue", "#e09a3a", f.beans(34, 370, 300, 180, 180) + f.corn(60, 370, 300, 180, 180) + f.sweetPotatoes(6, 370, 300, 160, 160) + f.stirMeat(370, 300, 140, 140, ...f.PORK, 6) + f.sausageSlices(8, 370, 300, 150, 150) + parsley()),
  "l-locro.carbonada": () => potStew("blue", "#cf7430", f.corn(70, 370, 300, 180, 180) + f.sweetPotatoes(9, 370, 300, 165, 165) + f.potatoes(5, 370, 300, 150, 150) + f.stirMeat(370, 300, 150, 150, undefined, undefined, 11) + parsley()),
  "d-soup": () => potStew("green", "#f0c564", f.noodles(26, 370, 300, 180, 180) + f.carrots(9, 370, 300, 165, 165) + f.stirMeat(370, 300, 145, 145, ...f.CHICKEN, 9) + parsley()),
  "d-soup.squash": () => f.cloth("green") + f.plate(320, 305, 270) + f.bowl(320, 300, 214, '<rect width="800" height="600" fill="#ef9f3b"/>' + f.swirl(320, 300, 150, "#f7bd6c") + f.cheeseCubes(9, 320, 300, 90, 90) + f.herbs(24, 320, 300, 120, 120)) + f.toast(690, 210, 14, "", 1.15) + f.toast(700, 395, -8, "", 1.15),
  "d-soup.rice": () => potStew("green", "#efcf7a", f.rice(370, 300, 170, 170, undefined, "#efcf7a", 110) + f.stirVeg(370, 300, 165, 165, 12) + f.at(20, 0, 0, eggs(3)) + parsley()),
  "d-soup.lentil": () => potStew("green", "#9a5c33", f.lentils(210, 370, 300, 180, 180) + f.carrots(10, 370, 300, 165, 165) + f.gratedCheese(34, 370, 300, 80, 70) + f.basil(370, 296, 0, 0.9)),

  /* Pastas rellenas y al horno */
  "l-gnocchi": () => full("green", f.gnocchi(34, 400, 300, 170, 158) + f.tomatoSauce(400, 298, 118, 100) + f.gnocchi(5, 400, 298, 66, 54) + f.gratedCheese(46, 400, 290, 100, 84) + f.basil(420, 272, 20, 1.1)),
  "l-gnocchi.meat": () => full("green", f.gnocchi(36, 400, 300, 170, 158) + f.meatSauce(400, 296, 124, 104) + f.gratedCheese(40, 400, 290, 92, 74)),
  "l-gnocchi.cream": () => full("green", f.gnocchi(36, 400, 300, 170, 158) + f.whiteSauce(400, 298, 130, 110) + f.at(400, 292, 0, f.hamFold(-56, 0, 0.8) + f.hamFold(52, -26, 0.75) + f.hamFold(30, 44, 0.75)) + f.herbs(30, 400, 298, 110, 92)),
  "l-gnocchi.chicken": () => full("green", f.gnocchi(36, 400, 300, 170, 158) + f.tomatoSauce(400, 298, 128, 108) + f.stirMeat(400, 295, 105, 88, ...f.CHICKEN, 9) + f.gratedCheese(24, 400, 290, 90, 74)),
  "l-lasagna": () => lasagnaPlate("#a5432c", "#6d2a1c"),
  "l-lasagna.ham": () => lasagnaPlate("#f0a79e", "#cf7a73"),
  "l-lasagna.spinach": () => lasagnaPlate("#6f9a43", "#446b24"),
  "l-lasagna.chicken": () => lasagnaPlate("#ecc48c", "#b98347"),
  "l-cannelloni": () => three(["#6f9a43", "#4f7a2d", "#f4ecd2"], ragu()),
  "l-cannelloni.beef": () => three(["#a05a3c", "#7b3d27", "#8d4a30"], ragu()),
  "l-cannelloni.ham": () => three(["#fdeebb", "#efa49b", "#e6857d"], f.whiteSauce(400, 300, 70, 190)),
  "l-cannelloni.corn": () => three(["#fbd550", "#f6c638", "#fff0bd"], f.whiteSauce(400, 300, 70, 190)),
  "l-pasta.butter": () => full("green", f.spaghetti(400, 300, 200, 186) + f.gratedCheese(80, 400, 295, 110, 92) + f.brick(400, 285, -8, 66, 48, "#fdf0a8", "#e0c25a") + f.herbs(30, 400, 300, 140, 124)),

  /* Parrilla y carnes */
  "l-asado": () => full("red", f.salad(555, 320, 74, 125) + f.ribs(300, 205, -8, 0.98) + f.ribs(310, 385, 5, 0.98)),
  "l-asado.mixed": () => full("red", f.salad(555, 320, 74, 125) + f.ribs(305, 205, -8, 0.98) + f.grilledChorizo(305, 385, 8, 1.35)),
  "l-asado.choripan": () => onBoard("red", f.hotDog(390, 300, -8, f.grilledChorizo(0, 0, 0, 1.85) + f.herbs(70, 0, 0, 160, 40), 1.45)),
  "l-asado.matambre": () => full("red", f.salad(560, 330, 66, 118) + f.at(315, 295, -14, f.steak(0, 0, 0, 1.45) + f.tomatoSauce(0, 0, 118, 66) + f.whiteSauce(0, 0, 96, 50) + f.tomatoSlice(-42, -4, 28) + f.tomatoSlice(34, 8, 28) + f.herbs(30, 0, 0, 90, 46))),
  "l-asado.potato": () => full("red", f.russianSalad(555, 315, 82, 135) + f.ribs(300, 205, -8, 0.98) + f.ribs(310, 385, 5, 0.98)),
  "l-meatballs": () => full("red", f.mash(545, 310, 92, 138) + f.tomatoSauce(320, 305, 150, 165) + balls() + f.herbs(26, 320, 300, 120, 130)),
  "l-meatballs.rice": () => full("red", f.rice(545, 305, 94, 142) + f.tomatoSauce(320, 305, 150, 165) + balls() + f.herbs(26, 320, 300, 120, 130)),
  "l-meatballs.pasta": () => full("red", f.spaghetti(400, 300, 200, 186) + f.tomatoSauce(400, 300, 140, 124) + f.at(400, 300, 0, [[-70, -40], [20, -62], [-28, 34], [62, 24]].map(([x, y]) => f.meatball(x, y, 42)).join("")) + f.gratedCheese(24, 400, 290, 100, 84)),
  "l-meatballs.lentil": () => full("red", f.mash(545, 310, 92, 138) + f.tomatoSauce(320, 305, 150, 165) + balls(LENTIL_BALL) + f.herbs(26, 320, 300, 120, 130)),
  "l-milanesa.fries": () => full("red", f.fries(540, 320, 92, 140, 44) + f.milanesa(290, 300, -72, 1.3) + f.lemon(420, 118, 20, 0.95)),
  "l-milanesa.rice": () => full("red", f.rice(530, 310, 102, 142) + f.milanesa(292, 300, -72, 1.3) + f.lemon(420, 118, 20, 0.95)),
  "l-shepherd.chicken": () => mold("red", ["#fbe3a0", "#dcb35a"], "#c98f50", f.stirMeat(478, 390, 165, 72, ...f.CHICKEN, 34)),
  "d-hotdog": () => inTwos("mustard", (y) => f.hotDog(400, y, -3, f.mustard(), 1.15)),
  "d-hotdog.cheese": () => inTwos("mustard", (y) => f.hotDog(400, y, -3, f.at(0, 0, 0, f.hamFold(-120, 2, 0.8) + f.hamFold(10, 0, 0.8) + f.hamFold(130, 2, 0.8)) + f.strings(36, 0, 0, 170, 22), 1.15)),
  "d-hotdog.egg": () => inTwos("mustard", (y) => f.hotDog(400, y, -3, [-150, -50, 50, 150].map((x) => f.lettuce(x, -44, 34, 0) + f.tomatoSlice(x + 34, 40, 24)).join("") + f.choppedEgg(0, 0, 160, 18), 1.15)),
  "d-fajitas": () => fajitas(f.stirVeg(350, 305, 62, 150, 9) + f.stirMeat(350, 305, 56, 140, undefined, undefined, 9)),
  "d-fajitas.chicken": () => fajitas(f.stirVeg(350, 305, 62, 150, 9) + f.stirMeat(350, 305, 56, 140, ...f.CHICKEN, 9)),
  "d-fajitas.beans": () => fajitas(f.beans(40, 350, 305, 62, 150) + f.cheeseCubes(8, 350, 305, 52, 130) + f.herbs(18, 350, 305, 60, 140)),

  /* Tartas, pizzas y empanadas que se sumaron */
  "l-tart.beef": () => pie(["#8d4a30", "#7b3d27", "#a05a3c", "#f1dcae"], ""),
  "l-tart.zucchini": () => pie(["#f6ebb5", "#9cbc5c", "#7fa345", "#fbd876"], ""),
  "l-tart.onion": () => pie(["#fdf0c4", "#f7e0a0", "#fffaf0", "#e3b96a"], f.browned(12, 0, 0, 66, 100)),
  "d-pizza.calabresa": () => pizza(cheesePizza() + f.sausageSlices(17, 400, 300, 175, 175)),
  "d-pizza.rucula": () => pizza(cheesePizza() + [[315, 220, 10], [465, 205, 60], [300, 370, 100], [430, 400, -20], [500, 320, 40]].map(([x, y, r]) => f.at(x, y, r, f.hamFold(0, 0, 0.8))).join("") + f.spinachPile(400, 300, 110, 105)),
  "d-pizza.egg": () => pizza(cheesePizza() + [[330, 215, 10], [480, 260, 60], [330, 390, 100], [470, 390, -20]].map(([x, y, r]) => f.at(x, y, r, f.hamFold(0, 0, 0.72))).join("") + f.choppedEgg(400, 300, 160, 160)),
  "d-empanadas.onion": () => onBoard("blue", f.empanada(250, 220, -18, 1.2) + f.empanada(545, 240, 14, 1.2) + f.openEmpanada(390, 430, -4, 1.2, ["#fffaf0", "#fbeab8", "#f3d391"])),
  "d-empanadas.spinach": () => onBoard("blue", f.empanada(250, 220, -18, 1.2) + f.empanada(545, 240, 14, 1.2) + f.openEmpanada(390, 430, -4, 1.2, ["#6f9a43", "#4f7a2d", "#f4ecd2"])),

  /* Verduras, ensaladas y huevos */
  "l-stuffed": () => vegCups(ZUCCHINI, ["#a05a3c", "#7b3d27", "#8d4a30"], f.gratedCheese(18, 0, 0, 50, 44)),
  "l-stuffed.ham": () => vegCups(ZUCCHINI, ["#fdeebb", "#efa49b", "#fbdf95"], f.browned(6, 0, 0, 46, 40)),
  "l-stuffed.pepper": () => vegCups(["#d8432f", "#9c2a1b", "#f0937c"], ["#fffaf0", "#a05a3c", "#8d4a30"], f.herbs(10, 0, 0, 44, 40)),
  "l-stuffed.tuna": () => vegCups(["#e05a45", "#a8321f", "#f6b19c"], ["#fffaf0", "#eed3bb", "#e3c0a4"], f.herbs(10, 0, 0, 44, 40)),
  "d-salad": () => saladBowl(f.stirMeat(360, 300, 150, 150, ...f.CHICKEN, 13) + eggs(2) + f.gratedCheese(26, 360, 300, 140, 140)),
  "d-salad.tuna": () => saladBowl(f.tunaFlakes(30, 360, 300, 110, 105) + eggs(3)),
  "d-salad.chickpea": () => saladBowl(f.chickpeas(60, 360, 300, 160, 160) + f.cheeseCubes(16, 360, 300, 150, 150)),
  "d-salad.ham": () => saladBowl(f.at(360, 300, 0, f.hamFold(-90, 70) + f.hamFold(80, 90) + f.hamFold(20, -110)) + f.cheeseCubes(14, 360, 300, 140, 140) + eggs(4)),
  "d-scramble": () => full("mustard", f.toast(565, 185, 14, "", 1.15) + f.scrambled(370, 335, 200, 145) + f.stirVeg(370, 330, 160, 110, 15) + f.herbs(26, 370, 330, 160, 110)),
  "d-scramble.gramajo": () => full("mustard", f.scrambled(400, 305, 205, 165) + f.fries(400, 300, 165, 130, 34) + f.at(400, 300, 0, f.hamFold(-90, -40, 0.75) + f.hamFold(70, -60, 0.75) + f.hamFold(-20, 70, 0.75) + f.hamFold(110, 50, 0.7)) + f.peas(24, 400, 300, 165, 130)),
  "d-scramble.spinach": () => full("mustard", f.toast(565, 185, 14, "", 1.15) + f.scrambled(370, 335, 200, 145) + f.scatterGreens(370, 330, 165, 115)),
};
