import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";

export const wordSchema = baseEntitySchema.extend({
  word: z.string().min(1),
  translation: z.string(),
  sentence: z.string(),
  learned: z.boolean(),
});
export type Word = z.infer<typeof wordSchema>;

export const englishSessionSchema = baseEntitySchema.extend({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  activityKey: z.string().min(1),
  minutes: z.number().int().positive(),
});
export type EnglishSession = z.infer<typeof englishSessionSchema>;

export type WordStatus = "pending" | "review" | "learned";

/** Pendiente: le falta traducción u oración. Repasar: completa. Aprendida: marcada como sabida. */
export function wordStatus(word: Pick<Word, "translation" | "sentence" | "learned">): WordStatus {
  if (word.learned) return "learned";
  if (!word.translation.trim() || !word.sentence.trim()) return "pending";
  return "review";
}

export function missingLabel(word: Pick<Word, "translation" | "sentence">): string | null {
  if (!word.translation.trim() && !word.sentence.trim()) return "Falta la traducción y tu oración";
  if (!word.translation.trim()) return "Falta la traducción";
  if (!word.sentence.trim()) return "Falta tu oración";
  return null;
}

/**
 * Palabras para el juego: solo las que estás practicando (completas y no aprendidas).
 * Primero las que hace más tiempo no tocás.
 */
export function practiceQueue(words: Word[], limit = 10): Word[] {
  return words
    .filter((w) => wordStatus(w) === "review")
    .sort((a, b) => a.updatedAt.localeCompare(b.updatedAt))
    .slice(0, limit);
}

/** Cuántas palabras entran en una práctica intensiva y cuántas veces pasa cada una. */
export const DRILL_WORDS = 6;
export const DRILL_REPEATS = 4;

/**
 * Tarjetas de la práctica intensiva: cada palabra pasa `times` veces, en vueltas mezcladas y
 * sin que la misma salga dos veces seguidas.
 */
export function drillCards(words: Word[], times = DRILL_REPEATS, random: () => number = Math.random): Word[] {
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
