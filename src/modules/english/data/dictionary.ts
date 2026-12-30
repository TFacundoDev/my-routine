import { z } from "zod";
import { getRank, includesAi } from "@/shared/access";
import { getApiClient } from "@/shared/api";
import { meaningSchema, sentenceSchema, type Meaning, type Sentence } from "../domain/dictionary";

const meaningsSchema = z.object({ meanings: z.array(meaningSchema) });
const sentencesSchema = z.object({ sentences: z.array(sentenceSchema) });

/** Hay cuenta y su rango incluye lo que usa IA. */
export function isDictionaryAvailable(): boolean {
  return getApiClient() !== null && includesAi(getRank());
}

async function ask<T>(path: string, params: Record<string, string>, schema: z.ZodType<T>): Promise<T> {
  const api = getApiClient();
  if (!api) throw new Error("No account");
  return schema.parse(await api.request<unknown>(`/dictionary/${path}?${new URLSearchParams(params).toString()}`));
}

export async function fetchMeanings(word: string): Promise<Meaning[]> {
  return (await ask("meanings", { word }, meaningsSchema)).meanings;
}

export async function fetchSentences(word: string, meaning: string): Promise<Sentence[]> {
  return (await ask("sentences", { word, meaning }, sentencesSchema)).sentences;
}
