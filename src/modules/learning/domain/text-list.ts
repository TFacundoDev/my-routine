import { plain } from "@/shared/lib/text";
import { sortItems, type ProjectTask, type TopicItem } from "./learning";

/** Un renglón de una lista: el texto y si está hecho. */
export interface ListLine {
  text: string;
  done: boolean;
}

/** La viñeta, el número o la casilla con que empieza un renglón copiado de otro lado: "- ", "• ", "3. ", "- [x] ". */
const BULLET = /^\s*(?:(?:[-*•–·]|\d{1,3}[.)])\s+)?(?:\[([ xX])\]\s*)?/;

const asText = (lines: string[]) => lines.map((text) => `- ${text}`).join("\n");

/** Lo que falta de un proyecto, como texto. */
export const ideasAsText = (tasks: ProjectTask[]): string => asText(tasks.filter((task) => !task.done).map((task) => task.text));

/** Los conceptos de un tema que todavía no aprendiste, como texto y en su orden. */
export const conceptsAsText = (items: TopicItem[]): string =>
  asText(
    sortItems(items)
      .filter((item) => item.status !== 2)
      .map((item) => item.title),
  );

/** Lo que hay de nuevo en un texto pegado: un elemento por renglón, sin viñetas, sin repetidos y sin los que ya están. */
export function newLines(pasted: string, existing: readonly string[]): { lines: ListLine[]; repeated: number } {
  const seen = new Set(existing.map(plain));
  const lines: ListLine[] = [];
  let repeated = 0;
  for (const row of pasted.split(/\r?\n/)) {
    const bullet = BULLET.exec(row);
    const text = row.slice(bullet?.[0].length ?? 0).trim();
    if (!text) continue;
    if (seen.has(plain(text))) {
      repeated++;
      continue;
    }
    seen.add(plain(text));
    lines.push({ text, done: bullet?.[1]?.toLowerCase() === "x" });
  }
  return { lines, repeated };
}
