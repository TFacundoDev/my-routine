import { t } from "@/shared/i18n";
import type { Word } from "./english";

/**
 * Completar varias palabras de una: la app arma un pedido para pegarle a Claude y después lee
 * su respuesta. No usa ninguna API paga: se copia y se pega a mano.
 */
export function meaningPrompt(words: Array<Pick<Word, "word">>): string {
  return [
    t("Complete these English words. Answer with ONLY one line per word, in this format:"),
    t("word | Spanish translation | short English sentence that uses it"),
    t("No titles, no numbering and no extra text."),
    "",
    ...words.map((w) => w.word),
  ].join("\n");
}

export interface Meaning {
  id: string;
  word: string;
  translation: string;
  sentence: string;
}

const clean = (text: string) =>
  text
    .replace(/[*_`]/g, "")
    .replace(/^\s*(?:[-•]|\d+[.)])\s+/, "")
    .trim();

/**
 * Lee la respuesta pegada: una línea por palabra separada por "|" (también acepta una tabla o una lista).
 * Solo devuelve las palabras que se habían pedido y completa lo que falta, sin pisar lo que ya escribiste.
 */
export function parseMeanings(reply: string, words: Word[]): Meaning[] {
  const byName = new Map(words.map((w) => [w.word.trim().toLowerCase(), w]));
  const found = new Map<string, Meaning>();
  for (const line of reply.split("\n")) {
    const cells = line
      .trim()
      .replace(/^\||\|$/g, "")
      .split("|")
      .map(clean);
    if (cells.length < 2) continue;
    const word = byName.get(cells[0]!.toLowerCase());
    if (!word) continue;
    const translation = word.translation.trim() || cells[1]!;
    const sentence = word.sentence.trim() || (cells[2] ?? "");
    if (translation === word.translation.trim() && sentence === word.sentence.trim()) continue;
    found.set(word.id, { id: word.id, word: word.word, translation, sentence });
  }
  return [...found.values()];
}
