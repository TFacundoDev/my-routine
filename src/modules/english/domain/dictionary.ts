import { z } from "zod";
import { t } from "@/shared/i18n";
import { plain } from "@/shared/lib/text";

/** Un significado del diccionario, con cuándo se usa. */
export const meaningSchema = z.object({
  translation: z.string().min(1),
  /** Si la API suma un tipo nuevo, se muestra como "other" en vez de fallar. */
  partOfSpeech: z.enum(["noun", "verb", "adjective", "adverb", "phrase", "other"]).catch("other"),
  context: z.string(),
});
export type Meaning = z.infer<typeof meaningSchema>;

export const PART_OF_SPEECH_LABELS: Record<Meaning["partOfSpeech"], string> = {
  noun: t("noun"),
  verb: t("verb"),
  adjective: t("adjective"),
  adverb: t("adverb"),
  phrase: t("phrase"),
  other: "",
};

export const sentenceSchema = z.object({ text: z.string().min(1), translation: z.string() });
export type Sentence = z.infer<typeof sentenceSchema>;

/** Hasta dónde traduce el diccionario. */
export const MAX_LOOK_UP = 200;

/**
 * Una oración entera y no una palabra o expresión: es larga, o son varias palabras que terminan en un signo.
 * Lleva una sola traducción (con sus comas) y no necesita otra oración de ejemplo.
 */
export function isSentence(text: string): boolean {
  const words = text.trim().split(/\s+/).length;
  return words > 6 || (words > 1 && /[.?!…]["')]*$/.test(text.trim()));
}

const partsOf = (translation: string) =>
  translation
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

/** Si ese significado ya está en lo que escribiste (que puede tener varios, separados por comas). */
export function hasMeaning(translation: string, meaning: string): boolean {
  return partsOf(translation).some((t) => plain(t) === plain(meaning));
}

/** Suma un significado a los que ya hay, o lo saca. Lo que escribiste vos no se toca. */
export function toggleMeaning(translation: string, meaning: string): string {
  const parts = partsOf(translation);
  const rest = parts.filter((t) => plain(t) !== plain(meaning));
  return (rest.length < parts.length ? rest : [...parts, meaning]).join(", ");
}

/** La traducción de una oración va entera: elegir otra la reemplaza, y elegir la misma la saca. */
export function toggleTranslation(translation: string, meaning: string): string {
  return plain(translation) === plain(meaning) ? "" : meaning;
}

/** El significado con el que se pide una oración: el primero, para que la oración sea de uno solo. */
export function mainMeaning(translation: string): string {
  return partsOf(translation)[0] ?? "";
}
