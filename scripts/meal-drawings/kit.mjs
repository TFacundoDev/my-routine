/** Las herramientas para dibujar: formas un poco irregulares, como de papel recortado, con luz desde arriba a la izquierda. */

let seed = 1;
/** Cada dibujo arranca con su semilla: siempre sale igual. */
export const reseed = (text) => {
  seed = [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
};
export const rnd = (min = 0, max = 1) => {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return min + (((t ^ (t >>> 14)) >>> 0) / 2 ** 32) * (max - min);
};
export const pick = (list) => list[Math.floor(rnd(0, list.length))];
const f = (n) => n.toFixed(1);
const rad = (deg) => (deg * Math.PI) / 180;

/** Una curva cerrada y suave que pasa por los puntos. */
export function smooth(points, closed = true) {
  const n = points.length;
  const at = (i) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return closed ? `${d}Z` : d;
}

export const poly = (points) => `M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}Z`;

/** Un óvalo irregular. */
export function blob(x, y, rx, ry = rx, wobble = 0.05, n = 12) {
  const start = rnd(0, 360);
  return smooth(
    Array.from({ length: n }, (_, i) => {
      const a = rad(start + (360 / n) * i);
      const k = 1 + rnd(-wobble, wobble);
      return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k];
    }),
  );
}

/** Un rectángulo de esquinas redondas, apenas torcido. */
export function slab(x, y, w, h, r = 12, wobble = 2) {
  const j = () => rnd(-wobble, wobble);
  const [l, t, R, b] = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
  return `M${f(l + r)} ${f(t + j())}L${f(R - r)} ${f(t + j())}Q${f(R)} ${f(t)} ${f(R + j())} ${f(t + r)}L${f(R + j())} ${f(b - r)}Q${f(R)} ${f(b)} ${f(R - r)} ${f(b + j())}L${f(l + r)} ${f(b + j())}Q${f(l)} ${f(b)} ${f(l + j())} ${f(b - r)}L${f(l + j())} ${f(t + r)}Q${f(l)} ${f(t)} ${f(l + r)} ${f(t + j())}Z`;
}

export const p = (d, fill, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
export const line = (d, color, width, more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
export const at = (x, y, rot, content, scale = 1) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${scale})">${content}</g>`;
/** Con sombra sobre lo que tiene abajo. */
export const lift = (content, soft = false) => `<g filter="url(#${soft ? "soft" : "shadow"})">${content}</g>`;

let clips = 0;
export const clip = (d, content) => {
  const id = `c${clips++}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${content}</g>`;
};

/** Una pieza con volumen: el borde de abajo oscuro, el cuerpo corrido hacia la luz y, encima, lo que lleve. */
export const piece = (d, base, dark, inside = "", depth = 5) => p(d, dark) + clip(d, `<g transform="translate(${-depth * 0.8} ${-depth})">${p(d, base)}</g>${inside}`);

/** Muchas cositas adentro de un óvalo, repartidas parejo. */
export function scatter(count, x, y, rx, ry, draw) {
  const n = Math.max(1, Math.round(count));
  const start = rnd(0, 360);
  const spots = Array.from({ length: n }, (_, i) => [start + i * 137.5 + rnd(-24, 24), Math.min(1, Math.sqrt((i + rnd(0.1, 0.9)) / n))]);
  // Mezcladas: si no, las del borde quedarían siempre arriba.
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd(0, i + 1));
    [spots[i], spots[j]] = [spots[j], spots[i]];
  }
  return spots.map(([a, r], i) => draw(x + Math.cos(rad(a)) * rx * r, y + Math.sin(rad(a)) * ry * r, i)).join("");
}

/** Repartidas en círculo. */
export const ring = (count, x, y, r, draw, start = 0) =>
  Array.from({ length: count }, (_, i) => {
    const a = start + (360 / count) * i;
    return draw(x + Math.cos(rad(a)) * r, y + Math.sin(rad(a)) * r, a, i);
  }).join("");

export const specks = (count, x, y, rx, ry, colors, min = 1.5, max = 4) =>
  scatter(count, x, y, rx, ry, (cx, cy) => p(blob(cx, cy, rnd(min, max), rnd(min, max), 0.25, 6), pick(colors)));
