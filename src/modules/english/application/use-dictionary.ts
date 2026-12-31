"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { DailyLimitError } from "@/shared/api";
import { fetchMeanings, fetchSentences, isDictionaryAvailable } from "../data/dictionary";

export { isDictionaryAvailable };

/** Ya se usó lo del día: insistir no sirve, hay que esperar a mañana. */
export const isDailyLimit = (error: unknown): boolean => error instanceof DailyLimitError;

// quiet: si falla, lo cuenta la pantalla donde se pidió; no es un problema con los datos guardados.
const meta = { quiet: true };

/** Los significados de una palabra. Quedan en memoria, así reabrirla no vuelve a preguntar. */
export function useMeanings(word: string) {
  return useQuery({ queryKey: ["dictionary", "meanings", word.trim().toLowerCase()], queryFn: () => fetchMeanings(word), retry: 0, meta });
}

/** Oraciones de ejemplo: solo cuando se piden. */
export function useSentences() {
  return useMutation({ mutationFn: ({ word, meaning }: { word: string; meaning: string }) => fetchSentences(word, meaning), meta });
}
