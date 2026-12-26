import { plain } from "@/shared/lib/text";
import { sortItems, type ProjectTask, type TopicItem } from "./learning";

/** Un renglón de una lista: el texto y si está hecho. */
export interface ListLine {
  text: string;
  done: boolean;
}

/** La viñeta, el número o la casilla con que empieza un renglón copiado de otro lado: "- ", "• ", "3. ", "- [x] ". */
const BULLET = /^\s*(?:(?:[-*•–·]|\d{1,3}[.)])\s+)?(?:\[([ xX])\]\s*)?/;

const formatLine = ({ text, done }: ListLine) => (done ? `- [x] ${text}` : `- ${text}`);

/** Todas las ideas de un proyecto como texto: primero las pendientes, después las hechas. */
export function ideasAsText(tasks: ProjectTask[]): string {
  return [...tasks.filter((task) => !task.done), ...tasks.filter((task) => task.done)].map(formatLine).join("\n");
}

/** Todos los conceptos de un tema como texto, en su orden. */
export function conceptsAsText(items: TopicItem[]): string {
  return sortItems(items)
    .map((item) => formatLine({ text: item.title, done: item.status === 2 }))
    .join("\n");
}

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
