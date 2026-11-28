"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getLearningRepository } from "../data";
import type { ItemStatus, Topic, TopicItem } from "../domain/learning";

export const learningKeys = {
  all: ["learning"] as const,
};

export function useLearning() {
  return useQuery({ queryKey: learningKeys.all, queryFn: () => getLearningRepository().load() });
}

/** Puntos que pasaron a "aprendido" dentro del rango (para el resumen semanal). */
export function useLearnedBetween(from: string, to: string): number | undefined {
  const { data } = useLearning();
  return data?.items.filter((i) => i.status === 2 && i.updatedAt.slice(0, 10) >= from && i.updatedAt.slice(0, 10) <= to).length;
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
    restore: useMutation({
      mutationFn: ({ kind, id }: { kind: "topic" | "item" | "inbox"; id: string }) => repo().restore(kind, id),
      ...opts,
    }),
  };
}
