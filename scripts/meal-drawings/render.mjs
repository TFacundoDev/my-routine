/**
 * Dibuja los platos de Comida y los guarda en WebP: node scripts/meal-drawings/render.mjs [clave…]
 * Los dibujos están en scenes.mjs; las formas, en food.mjs.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { reseed } from "./kit.mjs";
import { SCENES } from "./scenes.mjs";

const OUT = new URL("../../public/meals/", import.meta.url);
const [WIDTH, HEIGHT, QUALITY] = [640, 480, 0.8];
const DEFS = `<defs><filter id="shadow" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="6" dy="9" stdDeviation="6" flood-color="#3a2415" flood-opacity=".3"/></filter><filter id="soft" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="2" dy="4" stdDeviation="2.5" flood-color="#3a2415" flood-opacity=".28"/></filter></defs>`;

const only = process.argv.slice(2);
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
let bytes = 0;
for (const [key, draw] of Object.entries(SCENES)) {
  if (only.length > 0 && !only.includes(key)) continue;
  reseed(key);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 800 600">${DEFS}${draw()}</svg>`;
  const data = await page.evaluate(
    async ([source, width, height, quality]) => {
      const image = new Image();
      image.src = URL.createObjectURL(new Blob([source], { type: "image/svg+xml" }));
      await image.decode();
      const canvas = Object.assign(document.createElement("canvas"), { width, height });
      canvas.getContext("2d").drawImage(image, 0, 0, width, height);
      return canvas.toDataURL("image/webp", quality).split(",")[1];
    },
    [svg, WIDTH, HEIGHT, QUALITY],
  );
  const file = Buffer.from(data, "base64");
  bytes += file.length;
  await writeFile(new URL(`${key}.webp`, OUT), file);
}
await browser.close();
console.log(`${Math.round(bytes / 1024)} KB`);
