"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getLearningRepository } from "../data";
import { describeStudyLog, type ItemStatus, type Project, type StudyLog, type Topic, type TopicItem } from "../domain/learning";
import type { RestorableKind } from "../data/learning.repository";

export const learningKeys = {
  all: ["learning"] as const,
  day: (date: string) => ["learning", "day", date] as const,
};

export function useLearning() {
  return useQuery({ queryKey: learningKeys.all, queryFn: () => getLearningRepository().load() });
}

/** Puntos que pasaron a "aprendido" dentro del rango (para el resumen semanal). */
export function useLearnedBetween(from: string, to: string): number | undefined {
  const { data } = useLearning();
  return data?.items.filter((i) => i.status === 2 && i.updatedAt.slice(0, 10) >= from && i.updatedAt.slice(0, 10) <= to).length;
}

/** Lo que hiciste hoy de aprendizaje, con nombres legibles (los borrados no aparecen). */
export function useStudyDay(date: string) {
  const { data } = useLearning();
  const logs = useQuery({ queryKey: learningKeys.day(date), queryFn: () => getLearningRepository().studyDay(date) });
  if (!data || !logs.data) return undefined;
  const entries = logs.data.flatMap((log) => {
    const described = describeStudyLog(log, data);
    return described ? [{ log, ...described }] : [];
  });
  return { entries, done: entries.length > 0 };
}

export function useToggleStudy(date: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ target, refId }: { target: StudyLog["target"]; refId: string }) => getLearningRepository().toggleStudy(date, target, refId),
    onSuccess: () => client.invalidateQueries({ queryKey: learningKeys.day(date) }),
  });
}

export function useLearningActions() {
  const client = useQueryClient();
  const repo = getLearningRepository;
  const refresh = () => client.invalidateQueries({ queryKey: learningKeys.all });
  const opts = { onSuccess: refresh };

  return {
    addTopic: useMutation({ mutationFn: (name: string) => repo().addTopic(name), ...opts }),
    saveTopic: useMutation({ mutationFn: (topic: Topic) => repo().saveTopic(topic), ...opts }),
    deleteTopic: useMutation({ mutationFn: (id: string) => repo().deleteTopic(id), ...opts }),
    addItem: useMutation({
      mutationFn: ({ topicId, title, status }: { topicId: string; title: string; status?: ItemStatus }) => repo().addItem(topicId, title, status),
      ...opts,
    }),
    saveItem: useMutation({ mutationFn: (item: TopicItem) => repo().saveItem(item), ...opts }),
    deleteItem: useMutation({ mutationFn: (id: string) => repo().deleteItem(id), ...opts }),
    addInbox: useMutation({ mutationFn: (title: string) => repo().addInbox(title), ...opts }),
    deleteInbox: useMutation({ mutationFn: (id: string) => repo().deleteInbox(id), ...opts }),
    addProject: useMutation({ mutationFn: (name: string) => repo().addProject(name), ...opts }),
    saveProject: useMutation({ mutationFn: (project: Project) => repo().saveProject(project), ...opts }),
    deleteProject: useMutation({ mutationFn: (id: string) => repo().deleteProject(id), ...opts }),
    restore: useMutation({
      mutationFn: ({ kind, id }: { kind: RestorableKind; id: string }) => repo().restore(kind, id),
      ...opts,
    }),
  };
}
