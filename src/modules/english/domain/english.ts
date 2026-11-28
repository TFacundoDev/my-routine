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
  if (!word.translation.trim()) return "Sin traducir";
  if (!word.sentence.trim()) return "Sin oración";
  return null;
}

/** Palabras para practicar: no aprendidas y con traducción. */
export function practiceQueue(words: Word[], limit = 10): Word[] {
  return words.filter((w) => !w.learned && w.translation.trim()).slice(0, limit);
}

export function minutesOn(sessions: EnglishSession[]): number {
  return sessions.reduce((sum, s) => sum + s.minutes, 0);
}

export function dictionaryUrl(word: string): string {
  return `https://dictionary.cambridge.org/dictionary/english-spanish/${encodeURIComponent(word.trim().toLowerCase())}`;
}
