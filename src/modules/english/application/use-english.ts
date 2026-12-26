"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { dayOf, isBetween } from "@/shared/lib/dates";
import { getEnglishRepository } from "../data";
import { englishDay, type Activity, type ActivityDraft, type EnglishDay } from "../domain/activities";
import { minutesOn, sortWords, type NewWord, type Word } from "../domain/english";

const englishKeys = {
  all: ["english"] as const,
  sessions: (from: string, to: string) => ["english", "sessions", from, to] as const,
  words: () => ["english", "words"] as const,
  activities: () => ["english", "activities"] as const,
};

/** Todas las actividades, incluidas las quitadas (sirven para nombrar lo ya hecho). */
function useAllActivities() {
  return useQuery({ queryKey: englishKeys.activities(), queryFn: () => getEnglishRepository().activities() });
}

/** Actividades vigentes, para practicar y editar. */
export function useActivities(): Activity[] | undefined {
  const { data } = useAllActivities();
  return data?.filter((a) => a.deletedAt === null);
}

export function useActivityMutations() {
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: englishKeys.activities() });
  const repo = getEnglishRepository;
  return {
    add: useMutation({ mutationFn: (draft: Omit<ActivityDraft, "key">) => repo().addActivity(draft), onSuccess: refresh }),
    addSuggested: useMutation({ mutationFn: (category?: Activity["category"]) => repo().addSuggestedActivities(category), onSuccess: refresh }),
    save: useMutation({ mutationFn: (activity: Activity) => repo().saveActivity(activity), onSuccess: refresh }),
    remove: useMutation({ mutationFn: (id: string) => repo().deleteActivity(id), onSuccess: refresh }),
    restore: useMutation({ mutationFn: (id: string) => repo().restoreActivity(id), onSuccess: refresh }),
  };
}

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
  const { data: activities } = useAllActivities();
  return data && activities ? englishDay(data, goal, activities) : undefined;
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
  return data?.filter((w) => isBetween(dayOf(w.createdAt), from, to)).length;
}

export function useWordMutations() {
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: englishKeys.words() });
  const repo = getEnglishRepository;

  const add = useMutation({ mutationFn: (word: NewWord) => repo().addWord(word), onSuccess: refresh });
  // scope: de a uno, en el orden en que se hicieron (al escribir se guarda seguido).
  const save = useMutation({ scope: { id: "save-word" }, mutationFn: (word: Word) => repo().saveWord(word), onSuccess: refresh });
  const saveOrder = useMutation({
    mutationFn: (changed: Word[]) => repo().saveWords(changed),
    // Al arrastrar, el nuevo orden se ve al instante, sin esperar a que se guarde.
    onMutate: (changed) => client.setQueryData<Word[]>(englishKeys.words(), (old) => old && sortWords(old.map((w) => changed.find((c) => c.id === w.id) ?? w))),
    onSettled: refresh,
  });
  const remove = useMutation({ mutationFn: (id: string) => repo().deleteWord(id), onSuccess: refresh });
  const restore = useMutation({ mutationFn: (id: string) => repo().restoreWord(id), onSuccess: refresh });

  return { add, save, saveOrder, remove, restore };
}
