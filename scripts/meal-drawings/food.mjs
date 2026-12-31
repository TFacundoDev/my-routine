import { at, blob, clip, lift, line, p, pick, piece, poly, ring, rnd, scatter, slab, smooth, specks } from "./kit.mjs";

/* ───────── La mesa ───────── */

const CLOTHS = {
  red: ["#f3e4d3", "#d9705c"],
  blue: ["#eae7dc", "#6f93a8"],
  green: ["#efe9d6", "#87a07c"],
  mustard: ["#f4ead2", "#dfa84e"],
  pink: ["#f6e6df", "#d9929a"],
};

/** Mantel a cuadros: rayas que se cruzan. */
export function cloth(name) {
  const [base, stripe] = CLOTHS[name];
  const step = 80;
  let out = `<rect width="800" height="600" fill="${base}"/>`;
  for (let x = -20; x < 800; x += step * 1.0) out += `<rect x="${x}" width="${step / 2}" height="600" fill="${stripe}" opacity=".42"/>`;
  for (let y = -30; y < 600; y += step * 1.0) out += `<rect y="${y}" width="800" height="${step / 2}" fill="${stripe}" opacity=".42"/>`;
  return out;
}

export const plate = (x, y, r, color = "#fbf8f1", rim = "#e4ded0") =>
  lift(p(blob(x, y, r, r, 0.006, 24), color)) + p(blob(x + 2, y + 3, r * 0.75, r * 0.75, 0.006, 24), rim) + p(blob(x, y, r * 0.74, r * 0.74, 0.006, 24), color);

/** Un plato hondo o una compotera, con lo de adentro recortado al borde. */
export function bowl(x, y, r, inside, color = "#5e8296", dark = "#47687a") {
  const mouth = blob(x, y, r * 0.86, r * 0.86, 0.006, 24);
  return lift(p(blob(x, y, r, r, 0.006, 24), color)) + p(mouth, dark) + clip(mouth, inside);
}

const metal = "#a9b0b1";
export const fork = (x, y, rot = 0) =>
  at(
    x,
    y,
    rot,
    lift(p(slab(0, 90, 15, 190, 7, 1), metal) + p("M-19 -105Q-21 -30 -7 -8L7 -8Q21 -30 19 -105L12 -105L11 -52L4 -52L3 -105L-3 -105L-4 -52L-11 -52L-12 -105Z", metal), true),
  );
export const knife = (x, y, rot = 0) => at(x, y, rot, lift(p(slab(0, 90, 17, 190, 7, 1), "#6b4a37") + p("M-9 -4L-9 -120Q12 -100 11 -4Z", metal), true));
export const spoon = (x, y, rot = 0) =>
  at(x, y, rot, lift(p(slab(0, 80, 13, 190, 6, 1), metal) + p(blob(0, -50, 23, 36, 0.01), metal) + p(blob(2, -47, 16, 27, 0.01), "#8e9697"), true));

/** Una taza vista de arriba, con su platito. */
export const cup = (x, y, drink = "latte", r = 74) => {
  const [liquid, foam] = { latte: ["#b98254", "#f0dcc0"], cocoa: ["#8a5a3f", "#c9a184"], milk: ["#fbf6ea", "#ffffff"], mateo: ["#8a5a3f", "#c9a184"] }[drink];
  const art =
    drink === "latte"
      ? p(
          smooth([
            [0, 26],
            [-26, 0],
            [-20, -22],
            [0, -13],
            [20, -22],
            [26, 0],
          ]),
          foam,
        )
      : p(blob(-10, -10, 20, 12, 0.1), foam);
  return (
    lift(p(blob(x, y, r * 1.42, r * 1.42, 0.006, 24), "#fbf8f1")) +
    p(blob(x, y, r * 1.08, r * 1.08, 0.006, 24), "#e9e2d3") +
    at(x, y, -35, lift(p(slab(r + 18, 0, 54, 26, 12, 1), "#fbf8f1"), true)) +
    lift(p(blob(x, y, r, r, 0.006, 24), "#ffffff"), true) +
    p(blob(x, y, r * 0.85, r * 0.85, 0.006, 24), "#d8cfbd") +
    p(blob(x + 2, y + 3, r * 0.79, r * 0.79, 0.006, 24), liquid) +
    at(x, y, 20, art, r / 62)
  );
};

/** Un vaso visto de arriba. */
export const glass = (x, y, color = "#fdfaf1", dark = "#ece4d2", r = 62) =>
  lift(p(blob(x, y, r, r, 0.006, 24), "#d3dfe0")) +
  p(blob(x, y, r * 0.88, r * 0.88, 0.006, 24), "#eef4f3") +
  p(blob(x + 2, y + 3, r * 0.8, r * 0.8, 0.006, 24), dark) +
  p(blob(x, y, r * 0.76, r * 0.76, 0.008, 24), color) +
  line(`M${x - r * 0.5} ${y - r * 0.62}Q${x - r * 0.8} ${y - r * 0.3} ${x - r * 0.8} ${y}`, "#ffffff", 5, 'opacity=".9"');

/** Un vaso alto de frente, con sorbete: para los licuados. */
export function tallGlass(x, y, color, dark, top = "") {
  const outer = "M-78 -170L78 -170L58 175Q56 190 40 190L-40 190Q-56 190 -58 175Z";
  const inner = "M-66 -118L66 -118L49 166Q47 176 36 176L-36 176Q-47 176 -49 166Z";
  return at(
    x,
    y,
    0,
    lift(at(24, -190, 12, p(slab(0, 40, 17, 250, 6, 0), "#d9705c") + p(slab(0, -20, 17, 18, 1, 0), "#f3e4d3") + p(slab(0, -70, 17, 18, 1, 0), "#f3e4d3")) + p(outer, "#dbe7e6")) +
      p(inner, dark) +
      clip(inner, `<g transform="translate(-10 0)">${p(inner, color)}</g>${specks(26, 0, 30, 60, 130, [dark], 2, 5)}`) +
      p(
        smooth([
          [-66, -116],
          [-30, -130],
          [10, -122],
          [40, -132],
          [66, -116],
          [30, -104],
          [-20, -106],
        ]),
        color,
      ) +
      top +
      line("M-60 -90L-48 120", "#ffffff", 7, 'opacity=".55"'),
  );
}

export const board = (x, y, w, h) =>
  lift(p(slab(x, y, w, h, 34, 3), "#c08a56")) +
  Array.from({ length: 6 }, (_, i) =>
    line(
      smooth(
        [
          [x - w / 2 + 24, y - h / 2 + 30 + (i * (h - 60)) / 5],
          [x, y - h / 2 + 24 + (i * (h - 60)) / 5 + rnd(-5, 8)],
          [x + w / 2 - 24, y - h / 2 + 30 + (i * (h - 60)) / 5],
        ],
        false,
      ),
      "#a97443",
      3,
      'opacity=".6"',
    ),
  ).join("");

/* ───────── Pan, huevos y quesos ───────── */

/** Una rebanada de pan lactal, con lo que lleve arriba. */
export function toast(x, y, rot, topping = "", size = 1, kind = "white") {
  const [crumb, dark, crust] = kind === "whole" ? ["#c99a64", "#a97a48", "#7d5230"] : ["#efc98a", "#d9a65f", "#b3753a"];
  const shape = smooth([
    [-62, -40],
    [-54, -74],
    [0, -80],
    [54, -74],
    [62, -40],
    [55, -18],
    [58, 60],
    [48, 72],
    [-48, 72],
    [-58, 60],
    [-55, -18],
  ]);
  return at(
    x,
    y,
    rot,
    lift(p(shape, crust)) + `<g transform="scale(.88)">${piece(shape, crumb, dark, specks(34, 0, 0, 52, 66, [dark, "#c98f4c"], 1.5, 4), 4)}</g>` + topping,
    size,
  );
}
export const meltedCheese = (w = 96, h = 104) =>
  piece(
    smooth([
      [-w / 2, -h / 2],
      [-w / 6, -h / 2 - 8],
      [w / 4, -h / 2 + 2],
      [w / 2, -h / 2 + 6],
      [w / 2 + 4, 0],
      [w / 2 - 6, h / 2 - 4],
      [w / 5, h / 2 + 8],
      [-w / 8, h / 2 - 5],
      [-w / 2 + 4, h / 2 + 5],
      [-w / 2 - 4, 6],
    ]),
    "#fbdc83",
    "#e5b548",
    scatter(5, 0, 0, w * 0.35, h * 0.35, (x, y) => p(blob(x, y, rnd(5, 11), rnd(4, 8), 0.2, 8), "#e8a94a", 'opacity=".75"')),
    4,
  );
export const spreadCheese = () => piece(blob(0, 0, 44, 50, 0.12, 10), "#fffaf0", "#e8dfcc", line("M-22 -18Q0 -32 20 -14M-20 6Q4 -8 24 10", "#efe6d4", 6), 4);
export const jam = () => piece(blob(4, 4, 28, 30, 0.2, 9), "#c23b46", "#8f2430", specks(10, 0, 0, 20, 22, ["#e0656b"], 2, 4), 3);

/** Pan con la miga a la vista: un sándwich cortado, apoyado con el corte para arriba. */
export function cutSandwich(x, y, rot, layers, w = 190, kind = "white") {
  const [crumb, crust] = { white: ["#f5dcae", "#c98a4a"], whole: ["#cfa26d", "#8a5a34"], roll: ["#f8e6c2", "#cf8f45"], toasted: ["#eebf78", "#a9682f"] }[kind];
  const thick = kind === "roll" ? 38 : 25;
  const total = thick * 2 + layers.reduce((s, l) => s + l[1], 0);
  let y0 = -total / 2;
  let out = p(slab(0, 0, w - 8, total - 4, 10, 1), "#9c6a3c");
  const bread = (top) => {
    const d = top
      ? `M${-w / 2} ${y0 + thick}L${-w / 2 + 2} ${y0 + 16}Q${-w / 2 + 6} ${y0} ${-w / 2 + 30} ${y0}L${w / 2 - 30} ${y0 - 1}Q${w / 2 - 6} ${y0} ${w / 2 - 2} ${y0 + 16}L${w / 2} ${y0 + thick}Z`
      : `M${-w / 2} ${y0}L${-w / 2 + 2} ${y0 + thick - 12}Q${-w / 2 + 6} ${y0 + thick} ${-w / 2 + 22} ${y0 + thick}L${w / 2 - 22} ${y0 + thick + 1}Q${w / 2 - 6} ${y0 + thick} ${w / 2 - 2} ${y0 + thick - 12}L${w / 2} ${y0}Z`;
    const s =
      p(d, crust) +
      clip(d, `<g transform="translate(0 ${top ? 6 : -6}) scale(.965 1)">${p(d, crumb)}</g>${specks(20, 0, y0 + thick / 2, w * 0.45, thick * 0.36, [crust], 1, 2.4)}`);
    y0 += thick;
    return s;
  };
  out += bread(true);
  for (const [kindOf, h] of layers) {
    const [c, d] = LAYERS[kindOf];
    const wavy = smooth([
      [-w / 2 - 5, y0 + h / 2],
      [-w / 2, y0 - 1],
      [-w / 4, y0 + rnd(-2, 3)],
      [0, y0 - 1],
      [w / 4, y0 + rnd(-2, 3)],
      [w / 2, y0 - 1],
      [w / 2 + 5, y0 + h / 2],
      [w / 2 - 2, y0 + h + 1],
      [w / 4, y0 + h + rnd(0, 5)],
      [0, y0 + h],
      [-w / 4, y0 + h + rnd(0, 5)],
      [-w / 2 + 2, y0 + h],
    ]);
    out += piece(wavy, c, d, "", 3);
    y0 += h;
  }
  out += bread(false);
  return at(x, y, rot, lift(out));
}
const LAYERS = {
  ham: ["#efa49b", "#d97f78"],
  cheese: ["#fbd876", "#e3b142"],
  lettuce: ["#8fb552", "#6a9139"],
  tomato: ["#e05a45", "#bb3d2d"],
  chicken: ["#f1d2a4", "#d8ad75"],
  milanesa: ["#c98338", "#a3642a"],
  egg: ["#fff6e2", "#f3c548"],
  tuna: ["#ecd3bd", "#cfae92"],
  omelette: ["#f7cf5b", "#dba93a"],
};

export const friedEgg = (x, y, s = 1) =>
  at(
    x,
    y,
    rnd(0, 360),
    lift(p(blob(0, 0, 62, 56, 0.12, 11), "#f1dfc0"), true) +
      `<g transform="scale(.95)">${p(blob(0, 0, 61, 55, 0.12, 11), "#fffdf6")}</g>` +
      piece(blob(4, -2, 25, 25, 0.03), "#f8b62d", "#e29320", p(blob(-5, -11, 8, 5, 0.1), "#fcd878"), 3),
    s,
  );
export const boiledEgg = (x, y, rot = 0, s = 1) =>
  at(
    x,
    y,
    rot,
    lift(
      piece(
        smooth([
          [0, -50],
          [29, -20],
          [36, 14],
          [22, 42],
          [0, 49],
          [-22, 42],
          [-36, 14],
          [-29, -20],
        ]),
        "#fffdf7",
        "#e8dfcf",
        "",
        4,
      ),
    ) + piece(blob(0, 12, 20, 21, 0.03), "#f7b93c", "#dd972a", p(blob(-5, 5, 7, 5, 0.1), "#fbd67f"), 3),
    s,
  );
/** Huevo revuelto: grumos amarillos amontonados. */
export const scrambled = (x, y, rx, ry, extra = "") =>
  lift(p(blob(x, y, rx, ry, 0.1, 14), "#e2ad3c")) +
  scatter(46, x, y, rx * 0.86, ry * 0.86, (a, b) => piece(blob(a, b, rnd(14, 24), rnd(10, 17), 0.2, 8), pick(["#fbd766", "#f9cc4f", "#fce08a"]), "#e6b23f", "", 3)) +
  extra +
  specks(22, x, y, rx * 0.8, ry * 0.8, ["#5f8a3c", "#7aa04a"], 1.5, 3.5);
export function omelette(x, y, rot, filling, s = 1) {
  const half = "M-165 -8C-150 -78 -60 -104 10 -102C95 -100 155 -62 168 -6C120 12 60 18 0 18C-60 18 -125 12 -165 -8Z";
  return at(
    x,
    y,
    rot,
    lift(p("M-160 0C-120 40 -50 52 0 52C60 52 125 38 162 0Z", "#eab440")) +
      filling +
      piece(
        half,
        "#fad25e",
        "#e2a838",
        scatter(14, 0, -44, 130, 34, (a, b) => p(blob(a, b, rnd(10, 26), rnd(4, 9), 0.25, 8), "#dd9a35", 'opacity=".55"')) + specks(16, 0, -44, 130, 34, ["#6f9a44"], 1.5, 3),
        6,
      ),
    s,
  );
}
export const filling = (colors) => scatter(26, 0, 30, 130, 13, (a, b) => piece(blob(a, b, rnd(10, 17), rnd(7, 11), 0.2, 7), pick(colors), "#00000022", "", 2));

/** Un trozo de queso o de dulce, cortado derecho. */
export function brick(x, y, rot, w, h, top, side) {
  return at(
    x,
    y,
    rot,
    lift(p(`M${-w / 2} ${-h / 2}L${w / 2} ${-h / 2}L${w / 2 + 16} ${-h / 2 + 20}L${w / 2 + 16} ${h / 2 + 20}L${-w / 2 + 16} ${h / 2 + 20}L${-w / 2} ${h / 2}Z`, side)) +
      p(slab(0, 0, w, h, 6, 1.5), top) +
      line(`M${-w / 2 + 10} ${-h / 2 + 9}L${w / 2 - 16} ${-h / 2 + 9}`, "#ffffff", 4, 'opacity=".45"'),
  );
}
export const ricottaPile = (x, y, r) =>
  lift(p(blob(x, y, r, r * 0.9, 0.08), "#e8dfcc")) + scatter(95, x, y, r * 0.88, r * 0.8, (a, b) => piece(blob(a, b, rnd(9, 17), rnd(8, 13), 0.2, 7), "#fffcf3", "#e6dcc7", "", 3));
export const honey = (x, y, w) =>
  line(
    smooth(
      [
        [x - w, y - 20],
        [x - w / 2, y + 20],
        [x - w / 5, y - 24],
        [x + w / 5, y + 22],
        [x + w / 2, y - 20],
        [x + w, y + 14],
      ],
      false,
    ),
    "#e09a24",
    9,
    'opacity=".92"',
  );
export const drizzle = (x, y, w, h, color, width = 10) =>
  line(
    smooth(
      Array.from({ length: 9 }, (_, i) => [x - w + (2 * w * i) / 8, y + (i % 2 ? h : -h)]),
      false,
    ),
    color,
    width,
  );

/** Medialuna: gajos que se achican hacia las puntas. */
export function medialuna(x, y, rot, s = 1, inside = "") {
  let out = "";
  const seg = [
    [-88, 34, 20, 17],
    [-68, 2, 29, 23],
    [-38, -22, 36, 30],
    [38, -22, 36, 30],
    [68, 2, 29, 23],
    [88, 34, 20, 17],
    [0, -32, 40, 35],
  ];
  for (const [a, b, rx, ry] of seg) out += piece(blob(a, b, rx, ry, 0.04, 10), "#dd9238", "#b06420", p(blob(a - 5, b - ry * 0.45, rx * 0.5, ry * 0.18, 0.1, 8), "#f5c57c"), 5);
  return at(x, y, rot, inside + lift(out), s);
}
export const cracker = (x, y, rot, top = "") =>
  at(
    x,
    y,
    rot,
    lift(
      piece(
        slab(0, 0, 74, 74, 9, 1.5),
        "#f2d7a0",
        "#d5ab66",
        ring(8, 0, 0, 22, (a, b) => p(blob(a, b, 2.6, 2.6, 0.1, 6), "#c49551")) + p(blob(0, 0, 2.6, 2.6, 0.1, 6), "#c49551"),
        4,
      ),
    ) + top,
  );

/* ───────── Carnes ───────── */

const crumbs = (x, y, rx, ry) => specks(120, x, y, rx, ry, ["#e9ae5c", "#b26f2b", "#f3c583", "#a05f24"], 1.8, 4.6);
export const milanesa = (x, y, rot = 0, s = 1, top = "") =>
  at(
    x,
    y,
    rot,
    lift(
      piece(
        smooth([
          [-128, -8],
          [-112, -56],
          [-52, -78],
          [14, -70],
          [78, -80],
          [126, -40],
          [130, 12],
          [96, 58],
          [36, 66],
          [-22, 80],
          [-88, 62],
        ]),
        "#d48f3f",
        "#a9662a",
        crumbs(0, 0, 122, 72),
        7,
      ),
    ) + top,
    s,
  );
export const napolitanaTop = () =>
  piece(
    smooth([
      [-96, -10],
      [-70, -52],
      [-10, -46],
      [50, -56],
      [96, -18],
      [84, 34],
      [24, 44],
      [-30, 54],
      [-80, 34],
    ]),
    "#cf4a34",
    "#a83424",
    "",
    4,
  ) +
  piece(
    smooth([
      [-80, -16],
      [-40, -40],
      [10, -34],
      [66, -40],
      [82, -6],
      [60, 26],
      [10, 28],
      [-34, 40],
      [-70, 20],
    ]),
    "#efa49b",
    "#d6837b",
    "",
    3,
  ) +
  piece(
    smooth([
      [-68, -14],
      [-30, -36],
      [20, -24],
      [58, -32],
      [72, 0],
      [46, 18],
      [4, 16],
      [-30, 30],
      [-60, 12],
    ]),
    "#fff1c4",
    "#ecd08a",
    scatter(6, 0, 0, 50, 20, (a, b) => p(blob(a, b, 9, 6, 0.2, 7), "#e9b65c", 'opacity=".7"')),
    3,
  ) +
  tomatoSlice(-22, -4, 21) +
  tomatoSlice(28, -8, 21) +
  specks(20, 0, 0, 62, 26, ["#4f7a37"], 1.8, 3.4);
export const lemon = (x, y, rot = 0, s = 1) =>
  at(
    x,
    y,
    rot,
    lift(p("M-46 0A46 46 0 0 1 46 0Z", "#f1c431"), true) +
      p("M-39 -4A39 39 0 0 1 39 -4Z", "#fdf3c4") +
      [-75, -45, -15, 15, 45, 75].map((a) => at(0, -5, a, p("M0 -3L-8 -30Q0 -36 8 -30Z", "#f7d95c"))).join(""),
    s,
  );

export const grilled = (x, y, rot, base = "#e0a75e", dark = "#b97a39", mark = "#7e4a22", s = 1, shape) => {
  const d =
    shape ??
    smooth([
      [-118, 6],
      [-98, -46],
      [-30, -62],
      [50, -52],
      [112, -22],
      [122, 14],
      [70, 42],
      [-6, 56],
      [-82, 48],
    ]);
  return at(x, y, rot, lift(piece(d, base, dark, [-90, -50, -10, 30, 70, 108].map((a) => line(`M${a - 22} -70L${a + 20} 70`, mark, 9, 'opacity=".62"')).join(""), 7)), s);
};
export const steak = (x, y, rot, s = 1) =>
  grilled(
    x,
    y,
    rot,
    "#97533a",
    "#6d3625",
    "#40200f",
    s,
    smooth([
      [-120, 10],
      [-110, -44],
      [-46, -74],
      [26, -62],
      [90, -66],
      [128, -20],
      [112, 34],
      [50, 52],
      [-14, 74],
      [-84, 60],
    ]),
  );
/** Pata y muslo dorados. */
export const chickenLeg = (x, y, rot, s = 1) =>
  at(
    x,
    y,
    rot,
    lift(
      p("M88 34L150 74Q142 92 156 98Q172 96 170 82Q186 80 178 64Q166 54 158 62L104 14Z", "#f4e8d3") +
        piece(
          smooth([
            [-120, -6],
            [-104, -62],
            [-44, -86],
            [24, -72],
            [70, -36],
            [112, 16],
            [106, 44],
            [72, 48],
            [22, 50],
            [-36, 74],
            [-94, 52],
          ]),
          "#d58a3c",
          "#a35c22",
          scatter(9, -20, -10, 80, 46, (a, b) => p(blob(a, b, rnd(12, 26), rnd(6, 12), 0.25, 8), "#b86a28", 'opacity=".5"')) + p(blob(-52, -46, 34, 11, 0.12), "#efb769"),
          8,
        ) +
        specks(24, -10, -6, 90, 46, ["#5d7f38", "#7a4218"], 1.6, 3.2),
    ),
    s,
  );
export const roastSlices = (x, y, rot, n = 4, colors = ["#a4604a", "#c98672", "#6b3425"]) =>
  at(
    x,
    y,
    rot,
    Array.from({ length: n }, (_, i) =>
      at(
        i * 46 - (n - 1) * 23,
        i * 5,
        8,
        lift(
          piece(
            smooth([
              [-52, -4],
              [-44, -60],
              [0, -76],
              [44, -58],
              [54, 0],
              [42, 58],
              [-4, 74],
              [-44, 54],
            ]),
            colors[2],
            "#4d2317",
            p(
              smooth([
                [-42, -4],
                [-36, -50],
                [0, -64],
                [36, -48],
                [44, 0],
                [34, 48],
                [-4, 62],
                [-36, 44],
              ]),
              colors[0],
            ) + p(blob(-2, 0, 26, 38, 0.1), colors[1], 'opacity=".75"'),
            5,
          ),
        ),
      ),
    ).join(""),
  );
export const chunks = (count, x, y, rx, ry, colors, dark, min = 13, max = 20) =>
  scatter(count, x, y, rx, ry, (a, b) => at(a, b, rnd(0, 360), lift(piece(slab(0, 0, rnd(min, max) * 2, rnd(min, max) * 1.6, 7, 3), pick(colors), dark, "", 4), true)));
export const fishFillet = (x, y, rot, s = 1) =>
  at(
    x,
    y,
    rot,
    lift(
      piece(
        smooth([
          [-150, 4],
          [-120, -40],
          [-40, -56],
          [50, -44],
          [120, -20],
          [160, 6],
          [112, 28],
          [30, 46],
          [-60, 50],
          [-124, 36],
        ]),
        "#f6dfb0",
        "#d4a963",
        [-90, -45, 0, 45, 90].map((a) => line(`M${a - 16} -46Q${a + 14} 0 ${a - 12} 44`, "#e3bf82", 6)).join("") +
          scatter(8, 0, 0, 120, 30, (a, b) => p(blob(a, b, rnd(10, 20), rnd(4, 8), 0.2, 8), "#d79a48", 'opacity=".6"')) +
          specks(18, 0, 0, 120, 32, ["#5f8a3c"], 1.6, 3.2),
        6,
      ),
    ),
    s,
  );
export const sausageSlices = (n, x, y, rx, ry) =>
  scatter(n, x, y, rx, ry, (a, b) => lift(piece(blob(a, b, 23, 21, 0.05, 10), "#c5432f", "#8d2a1d", specks(9, a, b, 14, 13, ["#f0b9a2"], 2, 4), 4), true));

/* ───────── Guarniciones ───────── */

export function mash(x, y, rx, ry, colors = ["#fbeec5", "#e6cf93", "#f3dfa8"]) {
  const d = blob(x, y, rx, ry, 0.07, 12);
  let swirls = "";
  for (let i = 0; i < 4; i++)
    swirls +=
      line(
        smooth(
          [
            [x - rx * 0.7, y - ry * 0.5 + i * ry * 0.36],
            [x - rx * 0.2, y - ry * 0.75 + i * ry * 0.36],
            [x + rx * 0.3, y - ry * 0.42 + i * ry * 0.36],
            [x + rx * 0.75, y - ry * 0.66 + i * ry * 0.36],
          ],
          false,
        ),
        colors[1],
        8,
        'opacity=".75"',
      ) +
      line(
        smooth(
          [
            [x - rx * 0.7, y - ry * 0.56 + i * ry * 0.36],
            [x - rx * 0.2, y - ry * 0.81 + i * ry * 0.36],
            [x + rx * 0.3, y - ry * 0.48 + i * ry * 0.36],
            [x + rx * 0.75, y - ry * 0.72 + i * ry * 0.36],
          ],
          false,
        ),
        "#fffaf0",
        4,
        'opacity=".5"',
      );
  return lift(piece(d, colors[0], colors[1], swirls, 7));
}
export const SQUASH = ["#f0a13c", "#cf7a22", "#f6b85f"];
export const fries = (x, y, rx, ry, n = 34) =>
  scatter(n, x, y, rx, ry, (a, b) => at(a, b, rnd(0, 360), lift(piece(slab(0, 0, rnd(74, 108), 15, 4, 1.5), pick(["#f8cd62", "#f4bf4b", "#fbd97f"]), "#cf9230", "", 3), true)));
export const rice = (x, y, rx, ry, colors = ["#fffdf5", "#f6efdd"], dark = "#e9dfc6", n = 380) =>
  lift(p(blob(x, y, rx, ry, 0.06, 14), dark)) +
  scatter(n, x, y, rx * 0.95, ry * 0.95, (a, b) => at(a, b, rnd(0, 180), p(blob(1.5, 2, 8.6, 4, 0.05, 8), dark) + p(blob(0, 0, 8.4, 3.8, 0.05, 8), pick(colors))));
export const YELLOW_RICE = [["#f9d667", "#f5c84c"], "#d59f2e"];
export const peas = (n, x, y, rx, ry) => scatter(n, x, y, rx, ry, (a, b) => piece(blob(a, b, 9, 9, 0.03, 8), "#8dbb4d", "#5f8b2f", "", 3));
export const tomatoSlice = (x, y, r = 32) =>
  lift(p(blob(x, y, r, r, 0.03), "#cb3f2d"), true) +
  p(blob(x, y, r * 0.86, r * 0.86, 0.03), "#ec6d55") +
  ring(5, x, y, r * 0.46, (a, b, deg) => at(a, b, deg, p(blob(0, 0, r * 0.25, r * 0.17, 0.08, 8), "#f8b08e") + p(blob(2, 0, r * 0.09, r * 0.05, 0.05, 6), "#fbe0ae")), rnd(0, 70));
export const lettuce = (x, y, r, rot = 0) => {
  const edge = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    const k = i % 2 ? 1 : 0.84;
    return [Math.cos(a) * r * k, Math.sin(a) * r * 0.78 * k];
  });
  return at(
    x,
    y,
    rot,
    lift(
      piece(
        smooth(edge),
        pick(["#93bb55", "#a8c96a", "#86ae4a"]),
        "#5d8635",
        line(`M${-r * 0.7} 0Q0 ${-r * 0.1} ${r * 0.75} 0M${-r * 0.2} 0L${r * 0.1} ${-r * 0.4}M${r * 0.15} 0L${r * 0.4} ${r * 0.34}`, "#d8e8ac", 5),
        5,
      ),
      true,
    ),
  );
};
export const salad = (x, y, rx, ry, more = "") =>
  scatter(12, x, y, rx, ry, (a, b) => lettuce(a, b, rnd(38, 54), rnd(0, 360))) +
  scatter(5, x, y, rx * 0.8, ry * 0.8, (a, b) => tomatoSlice(a, b, rnd(25, 32))) +
  scatter(4, x, y, rx * 0.8, ry * 0.8, (a, b) => `<ellipse cx="${a}" cy="${b}" rx="24" ry="17" fill="none" stroke="#e9d3e0" stroke-width="5"/>`) +
  more;
export const russianSalad = (x, y, rx, ry) =>
  lift(p(blob(x, y, rx, ry, 0.07), "#efe3c4")) +
  scatter(90, x, y, rx * 0.88, ry * 0.88, (a, b, i) =>
    i % 5 === 4
      ? piece(blob(a, b, 7.5, 7.5, 0.05, 8), "#8dbb4d", "#5f8b2f", "", 2)
      : at(a, b, rnd(0, 90), piece(slab(0, 0, 19, 18, 4, 1.5), i % 5 === 3 ? "#ef9340" : "#fcf1cf", i % 5 === 3 ? "#c96c22" : "#dcc78f", "", 3)),
  );
export const potatoes = (n, x, y, rx, ry) => chunks(n, x, y, rx, ry, ["#f3c866", "#eab850", "#f7d684"], "#b97e2c", 19, 27) + specks(20, x, y, rx, ry, ["#5d7f38"], 2, 4);
export const sweetPotatoes = (n, x, y, rx, ry) => chunks(n, x, y, rx, ry, ["#e88843", "#dd7633", "#f09c5b"], "#a94f1d", 19, 27);
const strip = (colors, dark) => (a, b) =>
  at(
    a,
    b,
    rnd(0, 360),
    lift(
      piece(
        smooth([
          [-36, 2],
          [-14, -11],
          [18, -9],
          [38, 4],
          [16, 9],
          [-14, 7],
        ]),
        pick(colors),
        dark,
        "",
        3,
      ),
      true,
    ),
  );
export const stirVeg = (x, y, rx, ry, n = 14) =>
  scatter(n, x, y, rx, ry, strip(["#dd4b38", "#e6604b"], "#a32e20")) +
  scatter(n, x, y, rx, ry, strip(["#7fac46", "#96bf5c"], "#54792c")) +
  scatter(n * 0.7, x, y, rx, ry, strip(["#fbf0d9", "#f3e0ba"], "#d3b98b")) +
  scatter(n * 0.6, x, y, rx, ry, strip(["#f2a53a"], "#c37818"));
export const stirMeat = (x, y, rx, ry, colors = ["#93523a", "#a5614a"], dark = "#5f2f1e", n = 16) =>
  scatter(n, x, y, rx, ry, (a, b) =>
    at(
      a,
      b,
      rnd(0, 360),
      lift(
        piece(
          smooth([
            [-40, 0],
            [-22, -17],
            [12, -15],
            [40, -4],
            [28, 14],
            [-12, 16],
          ]),
          pick(colors),
          dark,
          line("M-22 -4L20 -3", dark, 3, 'opacity=".4"'),
          4,
        ),
        true,
      ),
    ),
  );
export const CHICKEN = [["#efcb95", "#e5b777"], "#b98347"];
export const PORK = [["#e3b295", "#d9a283"], "#a96f50"];

/* ───────── Pastas y guisos ───────── */

export function spaghetti(x, y, rx, ry) {
  let out = lift(p(blob(x, y, rx, ry, 0.04, 14), "#d9ab52"));
  for (let i = 0; i < 80; i++) {
    const a = rnd(0, Math.PI * 2);
    const k = rnd(0.1, 0.92);
    const turn = rnd(0.7, 1.7);
    const pts = Array.from({ length: 6 }, (_, j) => [
      x + Math.cos(a + (turn * j) / 5) * rx * (k + Math.sin(j) * 0.05),
      y + Math.sin(a + (turn * j) / 5) * ry * (k + Math.cos(j) * 0.05),
    ]);
    const d = smooth(pts, false);
    out += line(d, "#d3a044", 11) + line(d, pick(["#fbe08d", "#f8d777", "#fce8a6"]), 7.5);
  }
  return out;
}
export const penne = (n, x, y, rx, ry) =>
  scatter(n, x, y, rx, ry, (a, b) =>
    at(
      a,
      b,
      rnd(0, 360),
      lift(
        piece("M-42 -13L34 -13L46 13L-30 13Z", pick(["#fadf8f", "#f7d579"]), "#cc9c42", line("M-26 -4L34 -4M-22 5L38 5", "#dcb159", 2.5), 4) +
          p("M34 -13L46 13L40 13L28 -13Z", "#c4913a"),
        true,
      ),
    ),
  );
export const ravioli = (n, x, y, rx, ry) =>
  scatter(n, x, y, rx, ry, (a, b) =>
    at(
      a,
      b,
      rnd(-40, 40),
      lift(
        piece(
          slab(0, 0, 80, 74, 10, 3),
          "#fbe6b0",
          "#d4ae62",
          p(slab(0, 0, 50, 46, 14, 2), "#f3d288") +
            p(slab(-3, -4, 44, 38, 14, 2), "#fff0c8") +
            [-1, 1].map((s) => line(`M-34 ${s * 32}L34 ${s * 32}M${s * 34} -30L${s * 34} 30`, "#dcb870", 2.5, 'stroke-dasharray="1 8"')).join(""),
          4,
        ),
      ),
    ),
  );
export const meatSauce = (x, y, rx, ry) =>
  lift(p(blob(x, y, rx, ry, 0.12, 12), "#b8412c"), true) +
  p(blob(x - 3, y - 4, rx * 0.93, ry * 0.92, 0.12, 12), "#cd5238") +
  scatter(38, x, y, rx * 0.82, ry * 0.8, (a, b) => piece(blob(a, b, rnd(7, 13), rnd(6, 10), 0.22, 7), pick(["#8d4a30", "#7b3d27", "#a05a3c"]), "#5a2917", "", 3));
export const tomatoSauce = (x, y, rx, ry) =>
  lift(p(blob(x, y, rx, ry, 0.12, 12), "#b8412c"), true) +
  p(blob(x - 3, y - 4, rx * 0.93, ry * 0.92, 0.12, 12), "#d9583d") +
  specks(26, x, y, rx * 0.8, ry * 0.8, ["#ec8264", "#a93622"], 3, 7);
export const whiteSauce = (x, y, rx, ry) => lift(piece(blob(x, y, rx, ry, 0.14, 12), "#fffaf0", "#e6dcc6", "", 4), true);
export const gratedCheese = (n, x, y, rx, ry) =>
  scatter(n, x, y, rx, ry, (a, b) => at(a, b, rnd(0, 360), p(slab(1, 1.5, rnd(11, 20), 4, 2, 0.5), "#dcb969") + p(slab(0, 0, rnd(11, 20), 4, 2, 0.5), "#fff0bd")));
export const basil = (x, y, rot = 0, s = 1) =>
  at(
    x,
    y,
    rot,
    [-38, 38].map((a) => at(0, 0, a, lift(piece("M0 0Q-22 -22 0 -52Q22 -22 0 0Z", "#6d9a3f", "#456b25", line("M0 -4L0 -44", "#a9c97a", 3), 3), true))).join("") +
      at(0, 4, 0, piece("M0 0Q-16 -16 0 -38Q16 -16 0 0Z", "#82ad50", "#456b25", "", 3)),
    s,
  );
/** Un guiso en su plato hondo: caldo, legumbres y lo que lleve. */
export const stew = (x, y, r, broth, legume, legumeDark, size, more) => {
  const n = Math.round(16000 / (size * size * 1.5));
  return bowl(
    x,
    y,
    r,
    p(blob(x, y, r, r, 0.01), broth) + scatter(n, x, y, r * 0.84, r * 0.84, (a, b) => piece(blob(a, b, size, size * 0.82, 0.08, 8), pick(legume), legumeDark, "", 2.5)) + more,
  );
};
export const carrots = (n, x, y, rx, ry) =>
  scatter(n, x, y, rx, ry, (a, b) => piece(blob(a, b, 17, 16, 0.05, 9), "#ee8c38", "#bb5f1b", p(blob(a - 2, b - 2, 6, 6, 0.1, 7), "#f6ab64"), 3));

/* ───────── Masas ───────── */

/** Porción de tarta: el borde de masa y el relleno a la vista. */
export function pieSlice(x, y, rot, colors, more, s = 1) {
  const wedge = "M0 178L-118 -96Q0 -150 118 -96Z";
  return at(
    x,
    y,
    rot,
    lift(p(wedge, "#b87a37")) +
      clip(wedge, `<g transform="translate(-4 -7)">${p(wedge, colors[0])}</g>` + specks(40, 0, 0, 90, 140, colors.slice(1), 4, 10) + more) +
      lift(
        piece(
          "M-130 -92Q0 -156 130 -92L120 -64Q0 -124 -120 -64Z",
          "#e8b468",
          "#bd7f38",
          [-90, -60, -30, 0, 30, 60, 90].map((a) => line(`M${a} -140L${a * 0.96} -84`, "#c98f48", 5)).join(""),
          5,
        ),
        true,
      ),
    s,
  );
}
export function empanada(x, y, rot, s = 1) {
  const d = "M-112 26C-116 -52 -58 -96 0 -96C58 -96 116 -52 112 26C60 42 -60 42 -112 26Z";
  const edge = Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI * (1.02 - (i / 10) * 1.04);
    return piece(blob(Math.cos(a) * 110, 18 - Math.sin(a) * 112, 16, 13, 0.08, 8), "#e2a04a", "#ab6626", "", 4);
  }).join("");
  return at(
    x,
    y,
    rot,
    lift(
      edge +
        piece(
          d,
          "#e9ac55",
          "#b87330",
          scatter(12, 0, -28, 86, 40, (a, b) => p(blob(a, b, rnd(8, 20), rnd(5, 10), 0.25, 8), "#c37b30", 'opacity=".55"')) + p(blob(-34, -62, 34, 10, 0.12), "#f7cf8d"),
          7,
        ),
    ),
    s,
  );
}
export function pizza(x, y, r, topping, slices = 8) {
  const cuts = Array.from({ length: slices / 2 }, (_, i) => at(x, y, 12 + (i * 360) / slices, line(`M${-r * 0.96} 0L${r * 0.96} 0`, "#a9692c", 3.5, 'opacity=".75"'))).join("");
  return (
    lift(
      piece(
        blob(x, y, r, r, 0.012, 20),
        "#e6ad5e",
        "#b2702d",
        ring(26, x, y, r * 0.93, (a, b) => p(blob(a, b, rnd(6, 13), rnd(4, 8), 0.2, 7), "#c07c34", 'opacity=".6"')),
        6,
      ),
    ) +
    p(blob(x, y, r * 0.86, r * 0.86, 0.02, 18), "#c9482f") +
    topping +
    cuts
  );
}
export const mozzarellaTop = (x, y, r) =>
  p(blob(x, y, r * 0.8, r * 0.8, 0.035, 18), "#eccb7a") +
  p(blob(x - 3, y - 4, r * 0.785, r * 0.785, 0.035, 18), "#fdeebb") +
  scatter(26, x, y, r * 0.68, r * 0.68, (a, b) => p(blob(a, b, rnd(9, 22), rnd(6, 14), 0.25, 8), pick(["#eab65b", "#f4cf83", "#e0a049"]), 'opacity=".75"'));
export const olive = (x, y) => lift(piece(blob(x, y, 14, 12, 0.05, 9), "#8f9a43", "#5f6826", p(blob(x + 3, y + 1, 4.5, 4, 0.1, 7), "#c5432f"), 3), true);
export const onionTop = (x, y, r, n = 46) =>
  scatter(n, x, y, r, r, (a, b) => at(a, b, rnd(0, 360), line("M-26 6Q0 -14 26 6", "#d8b98f", 8) + line("M-26 4Q0 -16 26 4", "#fff4df", 5.5)));
/** Una tortilla con una porción corrida, para ver el corte. */
export function potatoOmelette(x, y, r, inside = "", [top, dark, spots] = ["#eeb94c", "#b67828", ["#d2923a", "#c2812f", "#f7d27c"]]) {
  const arc = (from, to, big) => `M0 0L${r * Math.cos(from)} ${r * Math.sin(from)}A${r} ${r} 0 ${big} 1 ${r * Math.cos(to)} ${r * Math.sin(to)}Z`;
  const spot = (a, b) => p(blob(a, b, rnd(12, 32), rnd(8, 17), 0.25, 9), pick(spots), 'opacity=".6"');
  return (
    at(x, y, 0, lift(piece(arc(0.42, -0.42 + Math.PI * 2, 1), top, dark, scatter(36, -r * 0.1, 0, r * 0.84, r * 0.84, spot), 10))) +
    at(x + r * 0.2, y - 4, 0, lift(piece(arc(-0.38, 0.38, 0), top, dark, scatter(12, r * 0.6, 0, r * 0.34, r * 0.28, spot) + inside, 10)))
  );
}
export const pancake = (x, y, r) =>
  lift(
    piece(
      blob(x, y, r, r * 0.97, 0.02, 14),
      "#dd9a48",
      "#b06f2b",
      p(blob(x - 2, y - 3, r * 0.86, r * 0.83, 0.03, 12), "#cc8436") +
        scatter(12, x, y, r * 0.68, r * 0.66, (a, b) => p(blob(a, b, rnd(6, 15), rnd(4, 9), 0.25, 8), "#e9b368", 'opacity=".7"')),
      7,
    ),
  );

/* ───────── Dulces y frutas ───────── */

export const bananaSlice = (x, y, r = 25) =>
  lift(p(blob(x, y, r, r * 0.95, 0.03), "#e5c565"), true) +
  p(blob(x - 1, y - 2, r * 0.88, r * 0.84, 0.03), "#fff3c6") +
  ring(3, x, y, r * 0.24, (a, b) => p(blob(a, b, 3.2, 2, 0.1, 6), "#a98542"));
export const banana = (x, y, rot, s = 1) =>
  at(
    x,
    y,
    rot,
    lift(
      piece("M-128 -40C-86 40 26 66 124 10L132 -6L118 -12C50 14 -42 4 -96 -58L-112 -66Z", "#f8d04a", "#d49f22", line("M-104 -46C-50 26 40 38 120 0", "#e4b42f", 5), 6) +
        p("M118 -14L134 -8L128 12L118 8Z", "#7c5a27"),
    ),
    s,
  );
export const strawberry = (x, y, rot = 0, s = 1) =>
  at(
    x,
    y,
    rot,
    lift(
      piece(
        smooth([
          [0, 32],
          [-23, 6],
          [-24, -16],
          [0, -22],
          [24, -16],
          [23, 6],
        ]),
        "#dd4040",
        "#a82330",
        specks(14, 0, 0, 18, 20, ["#f8d68c"], 1.4, 2.4),
        4,
      ),
      true,
    ) + p("M0 -18L-20 -26L-6 -28L0 -38L6 -28L20 -26Z", "#6d9a3f"),
    s,
  );
export const blueberry = (x, y, r = 12) => piece(blob(x, y, r, r, 0.04, 9), "#51609a", "#333f6e", p(blob(x, y - 1, r * 0.34, r * 0.3, 0.2, 6), "#39457a"), 3);
export const orangeSegment = (x, y, rot) => at(x, y, rot, lift(piece("M-34 8Q0 -34 34 8Q0 20 -34 8Z", "#f49b32", "#cf6f16", line("M-20 4Q0 -14 20 4", "#fbc178", 4), 4), true));
export const fruits = (x, y, rx, ry) =>
  scatter(5, x, y, rx, ry, (a, b) => strawberry(a, b, rnd(0, 360), 1.05)) +
  scatter(4, x, y, rx, ry, (a, b) => orangeSegment(a, b, rnd(0, 360))) +
  scatter(9, x, y, rx, ry, (a, b) => blueberry(a, b)) +
  scatter(3, x, y, rx, ry, (a, b) => bananaSlice(a, b));
export const granola = (n, x, y, rx, ry) =>
  scatter(n, x, y, rx, ry, (a, b, i) =>
    i % 7 === 6
      ? piece(blob(a, b, 10, 7, 0.12, 7), "#7b4226", "#532812", "", 2)
      : piece(blob(a, b, rnd(8, 14), rnd(6, 10), 0.18, 7), pick(["#dba65a", "#c98d42", "#ecc587"]), "#99622a", "", 3),
  );
export const oatFlakes = (n, x, y, rx, ry) =>
  scatter(n, x, y, rx, ry, (a, b) =>
    at(a, b, rnd(0, 360), p(blob(1.5, 2, 13, 9, 0.12, 8), "#cba36a") + p(blob(0, 0, 12, 8, 0.12, 8), pick(["#f3deb4", "#ead0a0"])) + line("M-7 0L7 0", "#d3ae76", 2)),
  );
export const peanuts = (n, x, y, rx, ry) =>
  scatter(n, x, y, rx, ry, (a, b) =>
    at(
      a,
      b,
      rnd(0, 360),
      lift(
        piece(
          smooth([
            [-17, 0],
            [-9, -9],
            [0, -6],
            [9, -9],
            [17, 0],
            [9, 9],
            [0, 6],
            [-9, 9],
          ]),
          "#d9a45c",
          "#a5702f",
          "",
          3,
        ),
        true,
      ),
    ),
  );
export const peanutButter = (x, y, rx, ry) =>
  lift(
    piece(
      blob(x, y, rx, ry, 0.14, 11),
      "#c98a48",
      "#955922",
      line(
        smooth(
          [
            [x - rx * 0.6, y],
            [x, y - ry * 0.4],
            [x + rx * 0.6, y - ry * 0.05],
          ],
          false,
        ),
        "#dfaa6c",
        7,
      ),
      4,
    ),
    true,
  );
export const swirl = (x, y, r, color) =>
  Array.from({ length: 3 }, (_, i) =>
    line(
      smooth(
        Array.from({ length: 9 }, (_, j) => {
          const a = (j / 8) * Math.PI * 1.7 + i * 2;
          return [x + Math.cos(a) * r * (0.3 + i * 0.26), y + Math.sin(a) * r * (0.3 + i * 0.26)];
        }),
        false,
      ),
      color,
      9,
    ),
  ).join("");
/** Un flan de frente, con su caramelo. */
export const flan = (x, y, s = 1, top = "") =>
  at(
    x,
    y,
    0,
    lift(p(blob(0, 96, 208, 42, 0.03, 16), "#9c4f16")) +
      p(blob(-8, 90, 190, 32, 0.04, 16), "#bd6a22") +
      lift(piece("M-104 -74Q0 -96 104 -74L140 76Q0 122 -140 76Z", "#f6ce73", "#dba645", specks(16, 0, 10, 100, 60, ["#e3b255"], 3, 6), 5)) +
      p(blob(0, -76, 106, 27, 0.02, 16), "#a7551a") +
      p(blob(-6, -81, 92, 19, 0.03, 16), "#c9742a") +
      p("M-92 -70Q-96 -10 -108 14Q-98 26 -86 12Q-78 -26 -70 -62ZM40 -56Q44 6 56 34Q68 42 74 26Q72 -20 70 -60Z", "#b4611f") +
      top,
    s,
  );
export const scoop = (x, y, r, color, dark) =>
  lift(
    piece(
      smooth(
        Array.from({ length: 36 }, (_, i) => {
          const a = (i / 36) * Math.PI * 2;
          const k = i % 2 ? 1.02 : 0.97;
          return [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k];
        }),
      ),
      color,
      dark,
      line(`M${x - r * 0.5} ${y - r * 0.3}Q${x - r * 0.1} ${y - r * 0.7} ${x + r * 0.4} ${y - r * 0.4}`, "#ffffff", 7, 'opacity=".4"'),
      8,
    ),
  );
export const mate = (x, y) =>
  lift(piece(blob(x, y, 82, 82, 0.03, 16), "#7d4a2a", "#4f2b16", "", 7)) +
  p(blob(x, y, 60, 60, 0.02, 16), metal) +
  p(blob(x, y, 52, 52, 0.02, 16), "#5b6d2b") +
  specks(90, x, y, 46, 46, ["#8aa048", "#a7b765", "#6f8237"], 2, 5) +
  at(x + 14, y - 8, 38, lift(p(slab(0, -66, 13, 170, 6, 1), "#c9cdca") + p(slab(0, -146, 20, 16, 6, 1), "#dfb24c"), true));
export const cinnamon = (x, y, rx, ry) => specks(90, x, y, rx, ry, ["#9a5526", "#b46d38"], 1.5, 4);
export const wrap = (x, y, rot, s = 1) =>
  at(
    x,
    y,
    rot,
    lift(
      piece(
        slab(0, 0, 230, 92, 40, 3),
        "#f3d9a4",
        "#cda25e",
        scatter(16, -14, 0, 90, 34, (a, b) => p(blob(a, b, rnd(7, 16), rnd(5, 9), 0.25, 8), "#c48a43", 'opacity=".6"')),
        7,
      ) +
        p(blob(108, 0, 24, 41, 0.03, 12), "#dcb477") +
        clip(
          blob(108, 0, 19, 34, 0.03, 12),
          p(blob(108, 0, 22, 38, 0.02), "#8fb552") +
            [
              ["#f1d2a4", -16],
              ["#e05a45", 4],
              ["#fff4df", 18],
              ["#dd8a3a", -30],
            ]
              .map(([c, y0]) => p(blob(106, y0, 14, 8, 0.15, 8), c))
              .join(""),
        ),
    ),
    s,
  );
export const spinachPile = (x, y, rx, ry) =>
  lift(p(blob(x, y, rx, ry, 0.1, 12), "#3f6326")) +
  scatter(26, x, y, rx * 0.86, ry * 0.82, (a, b) =>
    at(a, b, rnd(0, 360), piece("M-30 0Q-8 -20 30 -2Q6 18 -30 0Z", pick(["#5f8a36", "#4f7a2d", "#729c45"]), "#34541e", line("M-22 0L22 -1", "#93b566", 2.5), 3)),
  );
export const corn = (n, x, y, rx, ry) => scatter(n, x, y, rx, ry, (a, b) => piece(blob(a, b, 9, 8, 0.1, 7), pick(["#fbd550", "#f6c638"]), "#cf9820", "", 2.5));

/* ───────── Combinaciones que se repiten ───────── */

export { at };
export const strings = (n, x, y, rx, ry) => scatter(n, x, y, rx, ry, (a, b) => line(`M${a - 20} ${b}Q${a} ${b + rnd(-16, 16)} ${a + 22} ${b + 4}`, "#fff3c4", 6));
/** Rodajas de banana en abanico. */
export const fan = (n, x, y) => Array.from({ length: n }, (_, i) => bananaSlice(x + i * 30 - n * 6, y + Math.sin(i * 0.7) * 26 + rnd(-4, 4), 31)).join("");
export const powder = (x, y, s = 1) =>
  at(
    x,
    y,
    0,
    lift(piece(blob(0, 0, 66, 66, 0.01, 18), "#3f4a52", "#262e34", "", 4) + p(slab(104, 0, 100, 24, 10, 1), "#3f4a52")) +
      p(blob(0, 0, 54, 54, 0.02, 16), "#ecd8b4") +
      p(blob(-6, -8, 40, 36, 0.08, 12), "#f8ead0") +
      specks(50, 0, 0, 48, 48, ["#dcc393", "#fff6e4"], 1.5, 3.5),
    s,
  );
export const stack = (x, y, r) => pancake(x + 22, y + 26, r) + pancake(x - 16, y + 8, r) + pancake(x + 4, y - 12, r);
export const hamFold = (x, y, s = 1) =>
  at(
    x,
    y,
    rnd(-10, 10),
    lift(
      piece(
        smooth([
          [-56, 6],
          [-40, -30],
          [-6, -22],
          [24, -36],
          [56, -8],
          [44, 26],
          [8, 18],
          [-24, 34],
        ]),
        "#f0a79e",
        "#cf7a73",
        line("M-34 -8Q0 10 38 -10", "#e58d86", 6),
        4,
      ),
      true,
    ),
    s,
  );
/** Lo que asoma de una medialuna rellena. */
export const peek = () =>
  at(0, 22, 0, piece("M-76 0Q0 44 76 0L70 26Q0 62 -70 26Z", "#efa49b", "#d97f78", "", 3) + piece("M-70 -10Q0 30 70 -10L64 10Q0 46 -64 10Z", "#fbd876", "#e3b142", "", 3));
export const lentils = (n, x, y, rx, ry) => scatter(n, x, y, rx, ry, (a, b) => piece(blob(a, b, 10, 8.4, 0.08, 8), pick(["#a9703f", "#8f5c2f", "#bb8450"]), "#5f3719", "", 2.5));
export const tunaFlakes = (n, x, y, rx, ry) =>
  scatter(n, x, y, rx, ry, (a, b) =>
    at(
      a,
      b,
      rnd(0, 360),
      lift(piece(blob(0, 0, rnd(15, 24), rnd(10, 15), 0.2, 8), pick(["#eed3bb", "#e3c0a4", "#f5e0cb"]), "#b8906f", line("M-10 0L10 -2", "#cfa98b", 2.5), 3), true),
    ),
  );
export const scatterTomato = (n, x, y, rx, ry) => scatter(n, x, y, rx, ry, (a, b) => tomatoSlice(a, b, rnd(24, 30)));
export const scatterEgg = (n, x, y, rx, ry) =>
  scatter(n, x, y, rx, ry, (a, b) => lift(piece(blob(a, b, rnd(16, 26), rnd(11, 17), 0.2, 8), pick(["#fbd766", "#fce08a"]), "#e0ab36", "", 3), true));
export const lettuceBed = (x, y, r) => scatter(16, x, y, r, r, (a, b) => lettuce(a, b, rnd(48, 66), rnd(0, 360)));
export const herbs = (n, x, y, rx, ry) => specks(n, x, y, rx, ry, ["#4f7a37", "#6b9a48"], 2, 4);
export const peppers = (n, x, y, rx, ry) => scatter(n, x, y, rx, ry, strip(["#dd4b38", "#e6604b"], "#a32e20"));
export const browned = (n, x, y, rx, ry) => scatter(n, x, y, rx, ry, (a, b) => p(blob(a, b, rnd(12, 30), rnd(6, 13), 0.25, 9), pick(["#d28f3a", "#c47a2a"]), 'opacity=".5"'));
/** Carne picada con cebolla, para lo que se ve adentro de una fuente. */
export const ground = (n, x, y, rx, ry) =>
  scatter(n, x, y, rx, ry, (a, b, i) =>
    i % 9 === 8
      ? piece(blob(a, b, 12, 8, 0.2, 7), "#f1dcae", "#c9a468", "", 2)
      : piece(blob(a, b, rnd(11, 19), rnd(9, 14), 0.22, 7), pick(["#8d4a30", "#7b3d27", "#a05a3c", "#6b3421"]), "#4c2212", "", 3),
  );
export const choppedEgg = (x, y, rx, ry) =>
  scatter(26, x, y, rx, ry, (a, b, i) => piece(blob(a, b, rnd(7, 12), rnd(6, 10), 0.2, 7), i % 3 === 0 ? "#f7b93c" : "#fffdf7", i % 3 === 0 ? "#dd972a" : "#e3d9c6", "", 2.5));
export const apple = (x, y, s = 1) =>
  at(
    x,
    y,
    0,
    lift(
      piece(
        smooth([
          [0, -52],
          [36, -66],
          [66, -36],
          [64, 14],
          [38, 58],
          [0, 52],
          [-38, 58],
          [-64, 14],
          [-66, -36],
          [-36, -66],
        ]),
        "#d8433a",
        "#9f2620",
        p(blob(-32, -30, 15, 22, 0.1), "#ee8074", 'opacity=".8"') + specks(20, 0, 6, 46, 40, ["#f0a08f"], 1.4, 2.6),
        7,
      ),
    ) +
      line("M0 -50Q4 -76 16 -86", "#6b4a2b", 7) +
      piece("M14 -76Q38 -100 62 -80Q42 -60 14 -76Z", "#7fac46", "#54792c", "", 3),
    s,
  );
/** Una hamburguesa de costado, con las capas a la vista. */
export function burger(x, y, s, layers) {
  const H = { lettuce: 24, tomato: 20, patty: 42, chicken: 42, lentil: 42, cheese: 16, ham: 16, egg: 24 };
  const C = {
    patty: ["#7d432c", "#54291a"],
    chicken: ["#d99a4b", "#a96a28"],
    lentil: ["#96653a", "#663f1f"],
    lettuce: ["#8fb552", "#5f8a34"],
    tomato: ["#e05a45", "#b23a2a"],
    cheese: ["#fbd35f", "#dda52f"],
    ham: ["#efa49b", "#d07a73"],
    egg: ["#fffaf0", "#e5dac6"],
  };
  const inside = layers.reduce((n, l) => n + H[l], 0);
  const top = -(104 + inside + 56) / 2;
  let y0 = top + 104 + inside;
  let out = lift(
    piece(`M-138 ${y0}L138 ${y0}Q142 ${y0 + 54} 104 ${y0 + 56}L-104 ${y0 + 56}Q-142 ${y0 + 54} -138 ${y0}Z`, "#e3a24f", "#b0702b", p(slab(0, y0 + 4, 270, 16, 6, 0), "#f8e0b4"), 6),
  );
  for (const l of [...layers].reverse()) {
    y0 -= H[l];
    const [c, d] = C[l];
    const h = H[l];
    if (l === "patty" || l === "chicken" || l === "lentil")
      out += piece(slab(0, y0 + h / 2, 296, h + 4, 20, 3), c, d, specks(40, 0, y0 + h / 2, 138, h * 0.42, [d, l === "patty" ? "#9c5a3d" : "#f0c078"], 2, 4.5), 5);
    else {
      const wave = Array.from({ length: 13 }, (_, i) => [-150 + i * 25, y0 + h + (i % 2 ? 9 : -3)]);
      out += piece(smooth([[-150, y0], [0, y0 - 3], [150, y0], ...wave.reverse()]), c, d, l === "egg" ? p(blob(-20, y0 + h, 40, 12, 0.05), "#f7b93c") : "", 4);
    }
  }
  const crown = `M-142 ${top + 104}C-150 ${top + 20} -76 ${top - 8} 0 ${top - 8}C76 ${top - 8} 150 ${top + 20} 142 ${top + 104}Q0 ${top + 116} -142 ${top + 104}Z`;
  return at(
    x,
    y,
    0,
    out +
      lift(
        piece(
          crown,
          "#e8a953",
          "#b8762d",
          p(blob(-54, top + 26, 42, 13, 0.1), "#f6cd8b") + scatter(20, 0, top + 36, 98, 28, (a, b) => at(a, b, rnd(-60, 60), p(blob(0, 0, 6.5, 3.8, 0.08, 7), "#fff3d6"))),
          8,
        ),
        true,
      ),
    s,
  );
}
/** Triángulo de sándwich de miga, con el relleno a la vista en el corte. */
export const miga = (x, y, rot) =>
  at(
    x,
    y,
    rot,
    lift(
      p("M-96 58L96 58L96 98L-96 98Z", "#fff8ea") +
        p("M-96 70L96 70L96 78L-96 78Z", "#efa49b") +
        p("M-96 79L96 79L96 86L-96 86Z", "#fbd876") +
        piece(
          poly([
            [-96, 58],
            [96, 58],
            [0, -92],
          ]),
          "#fffaf0",
          "#eadfc9",
          specks(24, 0, 10, 48, 42, ["#f1e6d0"], 2, 4),
          4,
        ),
    ),
  );
/** Una empanada abierta, con el relleno a la vista. */
export const openEmpanada = (x, y, rot, s, colors) =>
  empanada(x, y, rot, s) +
  at(
    x,
    y,
    rot,
    p(blob(6, -16, 72, 38, 0.1, 12), "#a5641f") +
      clip(
        blob(6, -16, 65, 32, 0.1, 12),
        p(blob(6, -16, 80, 50, 0.02), colors[1]) + scatter(34, 6, -16, 62, 30, (a, b) => piece(blob(a, b, rnd(8, 14), rnd(6, 10), 0.2, 7), pick(colors), "#a8763a", "", 2.5)),
      ),
    s,
  );
export const hamCheeseCut = (r) =>
  Array.from({ length: 2 }, (_, i) => p(`M${r * 0.2} ${-12 + i * 14}L${r} ${-26 + i * 28}L${r} ${-6 + i * 28}L${r * 0.2} ${0 + i * 14}Z`, i ? "#fdeebb" : "#efa49b")).join("");
export const quenelle = (x, y, color, dark) =>
  lift(piece(blob(x, y, 84, 54, 0.05, 14), color, dark, line(`M${x - 50} ${y - 10}Q${x} ${y - 42} ${x + 48} ${y - 16}`, "#dda06a", 9), 8));

/* ───────── Guisos, pastas rellenas y parrilla ───────── */

export const gnocchi = (n, x, y, rx, ry) =>
  scatter(n, x, y, rx, ry, (a, b) => at(a, b, rnd(0, 180), lift(piece(blob(0, 0, 27, 18, 0.05, 12), pick(["#fbe8b4", "#f6dd9e", "#fdefc8"]), "#c9a052", line("M-13 -8L-13 8M-4 -11L-4 11M5 -11L5 11M14 -8L14 8", "#e2c078", 3), 4), true)));
/** Fideos cortos de guiso (tirabuzón), sueltos en el caldo. */
export const noodles = (n, x, y, rx, ry) =>
  scatter(n, x, y, rx, ry, (a, b) => at(a, b, rnd(0, 360), piece(slab(0, 0, 50, 17, 8, 2), pick(["#f8dc92", "#f2cf78", "#fbe5a8"]), "#bf9238", line("M-16 -7L-9 7M-5 -7L2 7M7 -7L14 7", "#d9ac4e", 3), 3)));
/** Una porción de lasaña de costado: capas de masa y relleno, gratinada arriba. */
export function lasagna(x, y, filling, dark, s = 1) {
  const layer = (top, h, color, edge) => {
    const wave = Array.from({ length: 11 }, (_, i) => [-170 + i * 34, top + h + (i % 2 ? 5 : -3)]);
    return piece(smooth([[-170, top], [0, top - 3], [170, top], ...wave.reverse()]), color, edge, "", 3);
  };
  const layers = [0, 1, 2].map((i) => layer(-22 + i * 48, 24, filling, dark) + layer(2 + i * 48, 22, "#fae6ae", "#d3aa5c")).join("");
  return at(
    x,
    y,
    0,
    lift(p("M-172 -30L172 -30L172 122L-172 122Z", dark) + layers) +
      piece("M-172 -26L-132 -112L206 -112L172 -26Q0 -14 -172 -26Z", "#fbdf95", "#d6a548", browned(20, 18, -68, 130, 28) + specks(20, 18, -68, 140, 32, ["#5f8a36"], 2, 4), 5) +
      p("M172 -26L206 -112L206 34L172 122Z", dark),
    s,
  );
}
/** Un canelón enrollado, con el relleno asomando en la punta. */
export const cannelloni = (x, y, rot, fill, s = 1) =>
  at(x, y, rot, lift(piece(slab(0, 0, 270, 76, 34, 4), "#fbe6ae", "#cfa456", browned(9, -10, -4, 110, 22), 6)) + piece(blob(128, 0, 17, 32, 0.05, 12), fill[1], "#00000033", scatter(12, 128, 0, 11, 24, (a, b) => p(blob(a, b, 6, 5, 0.2, 7), pick(fill)))), s);
/** Una tira de asado, con sus huesos. */
export const ribs = (x, y, rot, s = 1) =>
  at(
    x,
    y,
    rot,
    lift(
      piece(slab(0, 0, 330, 122, 30, 6), "#8f4a2e", "#54261a", line("M-120 -40L-96 40M-46 -44L-22 44M34 -44L58 44M112 -40L134 38", "#5d2b1b", 9) + browned(12, 0, 0, 140, 42) + specks(26, 0, 0, 140, 44, ["#f3e4c8"], 1.5, 3), 9) +
        [-112, -38, 40, 114].map((a) => piece(blob(a, 57, 23, 14, 0.06, 10), "#f3e6cd", "#c4a982", p(blob(a, 57, 10, 6, 0.1, 8), "#c98f74"), 3)).join(""),
    ),
    s,
  );
export const grilledChorizo = (x, y, rot, s = 1) =>
  at(x, y, rot, lift(piece(smooth([[-104, -6], [-70, -31], [0, -36], [72, -30], [104, -4], [74, 28], [0, 34], [-72, 28]]), "#b04a2b", "#6f2816", line("M-56 -28L-42 26M-14 -34L0 32M30 -33L44 28", "#5d2010", 7) + p(blob(-10, -20, 62, 6, 0.1), "#d87a55", 'opacity=".6"'), 7)), s);
/** Un pancho visto de arriba; `top` va sobre la salchicha. */
export const hotDog = (x, y, rot, top = "", s = 1) =>
  at(
    x,
    y,
    rot,
    lift(piece(slab(0, 0, 400, 132, 60, 4), "#e5a755", "#b0702b", p(slab(0, 0, 370, 76, 36, 3), "#fbe7c0"), 8)) +
      lift(piece(slab(0, 0, 424, 52, 26, 3), "#cf6045", "#97392a", p(slab(-10, -13, 330, 8, 4, 1), "#ea9076", 'opacity=".8"'), 6), true) +
      top,
    s,
  );
export const mustard = (w = 330) => drizzle(0, 0, w / 2, 13, "#f2c230", 9);
/** Media verdura ahuecada y rellena: zapallito, morrón o tomate. */
export const stuffed = (x, y, [skin, dark, flesh], fill, top = "", s = 1) =>
  at(x, y, rnd(-12, 12), lift(piece(blob(0, 0, 102, 94, 0.05, 14), skin, dark, "", 10)) + p(blob(0, -3, 88, 80, 0.04, 14), flesh) + clip(blob(0, -3, 76, 68, 0.06, 14), p(blob(0, 0, 90, 84, 0.02), fill[0]) + scatter(46, 0, 0, 72, 66, (a, b) => piece(blob(a, b, rnd(9, 15), rnd(7, 11), 0.2, 7), pick(fill), "#00000033", "", 2.5))) + top, s);
export const meatball = (x, y, r = 40, colors = ["#8f4c31", "#54291a", "#a8633f"]) =>
  lift(piece(blob(x, y, r, r, 0.05, 14), colors[0], colors[1], scatter(9, x, y, r * 0.7, r * 0.7, (a, b) => p(blob(a, b, rnd(5, 9), rnd(4, 7), 0.2, 7), colors[2])) + p(blob(x - r * 0.3, y - r * 0.4, r * 0.3, r * 0.16, 0.1), "#ffffff", 'opacity=".25"'), 7), true);
export const beans = (n, x, y, rx, ry) => scatter(n, x, y, rx, ry, (a, b) => at(a, b, rnd(0, 360), piece(blob(0, 0, 16, 10, 0.08, 9), pick(["#fbf0dc", "#f1e1c2"]), "#c2a578", "", 3)));
export const chickpeas = (n, x, y, rx, ry) => scatter(n, x, y, rx, ry, (a, b) => piece(blob(a, b, 14, 13, 0.07, 9), pick(["#f3d190", "#e8bf74", "#f8dea8"]), "#b98a43", "", 3));
export const cheeseCubes = (n, x, y, rx, ry) => chunks(n, x, y, rx, ry, ["#fdf0bf", "#fbe59c"], "#dcb85c", 14, 19);
/** Hojas de espinaca cocida, sueltas entre otra cosa. */
export const scatterGreens = (x, y, rx, ry) => scatter(26, x, y, rx, ry, (a, b) => at(a, b, rnd(0, 360), piece(blob(0, 0, rnd(20, 32), rnd(11, 16), 0.2, 9), pick(["#4f7a2d", "#6b9338", "#5d8733"]), "#345419", line("M-16 0L16 0", "#8fb55c", 2.5), 3)));
