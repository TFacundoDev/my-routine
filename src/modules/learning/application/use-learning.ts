"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getLearningRepository } from "../data";
import {
  describeStudyLog,
  sortItems,
  type ItemStatus,
  type LearningNote,
  type Project,
  type ProjectTask,
  type StudyLog,
  type Topic,
  type TopicCategory,
  type TopicItem,
} from "../domain/learning";
import type { LearningSnapshot, RestorableKind } from "../data/learning.repository";

export const learningKeys = {
  all: ["learning"] as const,
  day: (date: string) => ["learning", "day", date] as const,
  notes: (date: string) => ["learning", "notes", date] as const,
  range: (from: string, to: string) => ["learning", "range", from, to] as const,
};

export function useLearning() {
  return useQuery({ queryKey: learningKeys.all, queryFn: () => getLearningRepository().load() });
}

/** Puntos que pasaron a "aprendido" dentro del rango (para el resumen semanal). */
export function useLearnedBetween(from: string, to: string): number | undefined {
  const { data } = useLearning();
  return data?.items.filter((i) => i.status === 2 && i.updatedAt.slice(0, 10) >= from && i.updatedAt.slice(0, 10) <= to).length;
}

/** Lo que hiciste un día de aprendizaje: conceptos y proyectos marcados, y notas libres. */
export function useStudyDay(date: string) {
  const { data } = useLearning();
  const logs = useQuery({ queryKey: learningKeys.day(date), queryFn: () => getLearningRepository().studyDay(date) });
  const notes = useQuery({ queryKey: learningKeys.notes(date), queryFn: () => getLearningRepository().notesOn(date) });
  if (!data || !logs.data || !notes.data) return undefined;
  const entries = logs.data.flatMap((log) => {
    const described = describeStudyLog(log, data);
    return described ? [{ log, ...described }] : [];
  });
  return { entries, notes: notes.data, done: entries.length > 0 || notes.data.length > 0 };
}

/** Lo aprendido en un rango de fechas, agrupado por día (para el calendario de Progreso). */
export function useLearningBetween(from: string, to: string): Record<string, string[]> | undefined {
  const { data } = useLearning();
  const range = useQuery({
    queryKey: learningKeys.range(from, to),
    queryFn: async () => {
      const repo = getLearningRepository();
      const [logs, notes] = await Promise.all([repo.studyBetween(from, to), repo.notesBetween(from, to)]);
      return { logs, notes };
    },
  });
  if (!data || !range.data) return undefined;
  const byDay: Record<string, string[]> = {};
  const add = (date: string, text: string) => (byDay[date] ??= []).push(text);
  for (const log of range.data.logs) {
    const described = describeStudyLog(log, data);
    if (described) add(log.date, log.target === "project" ? `Avancé ${described.title}` : `${described.title} (${described.context.replace("Tema · ", "")})`);
  }
  for (const note of range.data.notes) add(note.date, note.text);
  return byDay;
}

export function useToggleStudy(date: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ target, refId }: { target: StudyLog["target"]; refId: string }) => getLearningRepository().toggleStudy(date, target, refId),
    onSuccess: () => client.invalidateQueries({ queryKey: learningKeys.all }),
  });
}

export function useLearningActions() {
  const client = useQueryClient();
  const repo = getLearningRepository;
  const refresh = () => client.invalidateQueries({ queryKey: learningKeys.all });
  const opts = { onSuccess: refresh };

  return {
    addTopic: useMutation({
      mutationFn: ({ name, categoryId = null }: { name: string; categoryId?: string | null }) => repo().addTopic(name, categoryId),
      ...opts,
    }),
    saveTopic: useMutation({ mutationFn: (topic: Topic) => repo().saveTopic(topic), ...opts }),
    saveTopics: useMutation({
      mutationFn: (topics: Topic[]) => repo().saveTopics(topics),
      // Al arrastrar, el nuevo orden se ve al instante, sin esperar a que se guarde.
      onMutate: (changed) =>
        client.setQueryData<LearningSnapshot>(learningKeys.all, (old) => (old ? { ...old, topics: old.topics.map((t) => changed.find((c) => c.id === t.id) ?? t) } : old)),
      ...opts,
    }),
    addCategory: useMutation({ mutationFn: (name: string) => repo().addCategory(name), ...opts }),
    saveCategories: useMutation({
      mutationFn: (categories: TopicCategory[]) => repo().saveCategories(categories),
      onMutate: (changed) =>
        client.setQueryData<LearningSnapshot>(learningKeys.all, (old) =>
          old ? { ...old, categories: old.categories.map((c) => changed.find((x) => x.id === c.id) ?? c).sort((a, b) => a.position - b.position) } : old,
        ),
      ...opts,
    }),
    saveItems: useMutation({
      mutationFn: (items: TopicItem[]) => repo().saveItems(items),
      onMutate: (changed) =>
        client.setQueryData<LearningSnapshot>(learningKeys.all, (old) => (old ? { ...old, items: sortItems(old.items.map((i) => changed.find((x) => x.id === i.id) ?? i)) } : old)),
      ...opts,
    }),
    saveCategory: useMutation({ mutationFn: (category: TopicCategory) => repo().saveCategory(category), ...opts }),
    deleteCategory: useMutation({ mutationFn: (id: string) => repo().deleteCategory(id), ...opts }),
    addNote: useMutation({ mutationFn: ({ date, text }: { date: string; text: string }) => repo().addNote(date, text), ...opts }),
    saveNote: useMutation({ mutationFn: (note: LearningNote) => repo().saveNote(note), ...opts }),
    deleteNote: useMutation({ mutationFn: (id: string) => repo().deleteNote(id), ...opts }),
    /** Pasar una nota del día a concepto aprendido de un tema: el día queda registrado con ese concepto. */
    noteToConcept: useMutation({
      mutationFn: async ({ note, topicId }: { note: LearningNote; topicId: string }) => {
        const item = await repo().addItem(topicId, note.text, 2);
        await repo().toggleStudy(note.date, "item", item.id);
        await repo().deleteNote(note.id);
        return item;
      },
      ...opts,
    }),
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
    updateProjectTasks: useMutation({
      mutationFn: ({ id, updater }: { id: string; updater: (tasks: ProjectTask[]) => ProjectTask[] }) => repo().updateProjectTasks(id, updater),
      // Se ve al instante; se guarda sobre la versión más reciente.
      onMutate: ({ id, updater }) =>
        client.setQueryData<LearningSnapshot>(learningKeys.all, (old) =>
          old ? { ...old, projects: old.projects.map((p) => (p.id === id ? { ...p, tasks: updater(p.tasks) } : p)) } : old,
        ),
      ...opts,
    }),
    deleteProject: useMutation({ mutationFn: (id: string) => repo().deleteProject(id), ...opts }),
    restore: useMutation({
      mutationFn: ({ kind, id }: { kind: RestorableKind; id: string }) => repo().restore(kind, id),
      ...opts,
    }),
  };
}
