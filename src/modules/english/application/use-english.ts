"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getEnglishRepository } from "../data";
import { englishDay, type EnglishDay } from "../domain/activities";
import { minutesOn, type Word } from "../domain/english";

export const englishKeys = {
  all: ["english"] as const,
  sessions: (from: string, to: string) => ["english", "sessions", from, to] as const,
  words: () => ["english", "words"] as const,
};

export function useEnglishMinutesBetween(from: string, to: string): number | undefined {
  const { data } = useQuery({
    queryKey: englishKeys.sessions(from, to),
    queryFn: () => getEnglishRepository().sessionsBetween(from, to),
  });
  return data ? minutesOn(data) : undefined;
}

/** Cómo va el inglés del día: minutos y tipos de práctica que faltan. */
export function useEnglishDay(date: string, goal: number): EnglishDay | undefined {
  const { data } = useQuery({
    queryKey: englishKeys.sessions(date, date),
    queryFn: () => getEnglishRepository().sessionsBetween(date, date),
  });
  return data ? englishDay(data, goal) : undefined;
}

/** Marca o desmarca una actividad de inglés del día. */
export function useToggleEnglish() {
  const client = useQueryClient();
  return useMutation({
    scope: { id: "english-sessions" },
    mutationFn: async ({ date, activityKey, minutes, done }: { date: string; activityKey: string; minutes: number; done: boolean }) => {
      const repo = getEnglishRepository();
      if (done) await repo.logSession(date, activityKey, minutes);
      else await repo.removeSessions(date, activityKey);
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ["english", "sessions"] }),
  });
}

export function useWords() {
  return useQuery({ queryKey: englishKeys.words(), queryFn: () => getEnglishRepository().words() });
}

/** Palabras nuevas creadas dentro del rango (para el resumen semanal). */
export function useNewWordsBetween(from: string, to: string): number | undefined {
  const { data } = useWords();
  return data?.filter((w) => w.createdAt.slice(0, 10) >= from && w.createdAt.slice(0, 10) <= to).length;
}

export function useWordMutations() {
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: englishKeys.words() });
  const repo = getEnglishRepository;

  const add = useMutation({ mutationFn: (text: string) => repo().addWord(text), onSuccess: refresh });
  const save = useMutation({ mutationFn: (word: Word) => repo().saveWord(word), onSuccess: refresh });
  const remove = useMutation({ mutationFn: (id: string) => repo().deleteWord(id), onSuccess: refresh });
  const restore = useMutation({ mutationFn: (id: string) => repo().restoreWord(id), onSuccess: refresh });

  return { add, save, remove, restore };
}
