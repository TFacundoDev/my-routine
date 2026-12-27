import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";
import { t } from "@/shared/i18n";
import { isSentence } from "./dictionary";

export const wordSchema = baseEntitySchema.extend({
  word: z.string().min(1),
  translation: z.string(),
  sentence: z.string(),
  learned: z.boolean(),
  /** Lugar que le diste al ordenar tus palabras (menor va antes). null: todavía no la moviste, va después de las ordenadas. */
  position: z.number().nullable().default(null),
});
export type Word = z.infer<typeof wordSchema>;

export const englishSessionSchema = baseEntitySchema.extend({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  activityKey: z.string().min(1),
  minutes: z.number().int().positive(),
});
export type EnglishSession = z.infer<typeof englishSessionSchema>;

export type WordStatus = "pending" | "review" | "learned";

export const WORD_STATUS_LABELS: Record<WordStatus, string> = { pending: t("Incomplete"), review: t("Practicing"), learned: t("Learned|words") };

/** Pendiente: le falta traducción u oración (si anotaste una oración entera, alcanza con la traducción). Repasar: completa. Aprendida: marcada como sabida. */
export function wordStatus(word: Pick<Word, "word" | "translation" | "sentence" | "learned">): WordStatus {
  if (word.learned) return "learned";
  if (!word.translation.trim() || (!word.sentence.trim() && !isSentence(word.word))) return "pending";
  return "review";
}

/** Qué le falta a una palabra para poder jugarla (null si está completa o ya la aprendiste). */
export function missingLabel(word: Pick<Word, "word" | "translation" | "sentence" | "learned">): string | null {
  if (wordStatus(word) !== "pending") return null;
  return word.translation.trim() ? t("Add a sentence") : t("Add the meaning");
}

/** Las que ordenaste van antes que las demás, en tu orden. 0 si no hay diferencia: desempata quien llama. */
function byPriority(a: Word, b: Word): number {
  if (a.position === null || b.position === null) return Number(a.position === null) - Number(b.position === null);
  return a.position - b.position;
}

/** Tus palabras como se ven en la lista: primero las ordenadas por vos y después el resto, de la más nueva a la más vieja. */
export function sortWords(words: Word[]): Word[] {
  return [...words].sort((a, b) => byPriority(a, b) || b.createdAt.localeCompare(a.createdAt));
}

/**
 * Mover una palabra al lugar de otra, en una lista ya ordenada. Devuelve solo las que cambian: casi siempre
 * la movida, que toma un número entre sus vecinas. Si quedó debajo de otras sin ordenar, esas también
 * toman su lugar, para que nada cambie de orden a la vista.
 */
export function moveWord(list: Word[], fromId: string, toId: string): Word[] {
  const to = list.findIndex((w) => w.id === toId);
  const moved = list.find((w) => w.id === fromId);
  if (!moved || to < 0 || fromId === toId) return [];
  const next = list.filter((w) => w.id !== fromId);
  next.splice(to, 0, moved);
  const above = next.slice(0, to);
  if (above.some((w) => w.position === null)) {
    return next.slice(0, to + 1).flatMap((w, position) => (w.position === position ? [] : [{ ...w, position }]));
  }
  const before = above.at(-1)?.position ?? null;
  const after = next[to + 1]?.position ?? null;
  const position = before === null ? (after ?? 1) - 1 : after === null ? before + 1 : (before + after) / 2;
  return [{ ...moved, position }];
}

/** De las que ordenaste, cuántas entran siempre en cada ronda. El resto va rotando, para que ninguna quede olvidada. */
const PRIORITY_CARDS = 5;

/**
 * Palabras para el juego: solo las que estás practicando (completas y no aprendidas).
 * Primero las de más arriba en tu orden y después las que hace más tiempo no tocás.
 */
export function practiceQueue(words: Word[], limit = 10): Word[] {
  const ready = words.filter((w) => wordStatus(w) === "review");
  const top = ready
    .filter((w) => w.position !== null)
    .sort(byPriority)
    .slice(0, PRIORITY_CARDS);
  const rest = ready.filter((w) => !top.includes(w)).sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));
  return [...top, ...rest].slice(0, limit);
}

/** Lo que se anota de una palabra nueva: el significado se puede dejar para después. */
export interface NewWord {
  word: string;
  translation?: string;
}

/** Todas las que se pueden elegir para jugar (las no aprendidas): primero las que ya tienen significado, y entre ellas las que ordenaste. */
export function playableWords(words: Word[]): Word[] {
  const hasMeaning = (w: Word) => Number(w.translation.trim() !== "");
  return words.filter((w) => !w.learned).sort((a, b) => hasMeaning(b) - hasMeaning(a) || byPriority(a, b) || a.word.localeCompare(b.word));
}

/** Cuántas palabras se eligen solas con "Pick for me". */
export const SUGGESTED_WORDS = 10;

/**
 * Tarjetas para jugar con palabras elegidas: cada una pasa `times` veces, en vueltas mezcladas y
 * sin que la misma salga dos veces seguidas.
 */
export function drillCards(words: Word[], times: number, random: () => number = Math.random): Word[] {
  const cards: Word[] = [];
  for (let round = 0; round < times; round++) {
    const lap = [...words];
    for (let i = lap.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [lap[i], lap[j]] = [lap[j]!, lap[i]!];
    }
    if (lap.length > 1 && lap[0]!.id === cards.at(-1)?.id) lap.push(lap.shift()!);
    cards.push(...lap);
  }
  return cards;
}

/** Lo que respondés en cada tarjeta del juego. */
export type PracticeAnswer = "missed" | "keep" | "known";

export interface PracticeRound {
  cards: Word[];
  index: number;
  /** Última respuesta de cada palabra (por id). */
  results: Record<string, PracticeAnswer>;
  /** Palabras que ya se volvieron a poner al final (cada una vuelve una sola vez). */
  repeated: string[];
}

export function startRound(words: Word[]): PracticeRound {
  return { cards: words, index: 0, results: {}, repeated: [] };
}

/**
 * Responder la tarjeta actual. "No me salió" la vuelve a poner al final de la ronda (una vez);
 * "Sigo practicando" la deja como está; "Ya la sé" la pasa a aprendidas (eso lo guarda quien llama).
 */
export function answerCard(round: PracticeRound, answer: PracticeAnswer): PracticeRound {
  const card = round.cards[round.index];
  if (!card) return round;
  const next: PracticeRound = { ...round, index: round.index + 1, results: { ...round.results, [card.id]: answer } };
  // Si ya la sabés, no vuelve a salir en esta ronda.
  if (answer === "known") next.cards = round.cards.filter((c, i) => i <= round.index || c.id !== card.id);
  if (answer === "missed" && !round.repeated.includes(card.id)) {
    next.cards = [...round.cards, card];
    next.repeated = [...round.repeated, card.id];
  }
  return next;
}

/** Escribir el significado de la tarjeta actual: vale para todas las veces que sale en la ronda. */
export function describeCard(round: PracticeRound, translation: string): PracticeRound {
  const id = round.cards[round.index]?.id;
  return { ...round, cards: round.cards.map((c) => (c.id === id ? { ...c, translation } : c)) };
}

/** Resumen al terminar: cuántas palabras quedaron en cada respuesta (vale la última de cada una). */
export function roundSummary(round: PracticeRound): Record<PracticeAnswer, number> {
  const summary: Record<PracticeAnswer, number> = { missed: 0, keep: 0, known: 0 };
  for (const answer of Object.values(round.results)) summary[answer]++;
  return summary;
}

export function minutesOn(sessions: EnglishSession[]): number {
  return sessions.reduce((sum, s) => sum + s.minutes, 0);
}

export function dictionaryUrl(word: string): string {
  return `https://dictionary.cambridge.org/dictionary/english-spanish/${encodeURIComponent(word.trim().toLowerCase())}`;
}
