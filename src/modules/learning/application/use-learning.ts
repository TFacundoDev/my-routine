"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { dayOf, isBetween } from "@/shared/lib/dates";
import { newId } from "@/shared/lib/id";
import { getLearningRepository } from "../data";
import {
  belongsToBlock,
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
import type { ListLine } from "../domain/text-list";
import type { LearningSnapshot, RestorableKind, StudyBlockRef } from "../data/learning.repository";

const learningKeys = {
  all: ["learning"] as const,
  day: (date: string) => ["learning", "day", date] as const,
  notes: (date: string) => ["learning", "notes", date] as const,
};

export function useLearning() {
  return useQuery({ queryKey: learningKeys.all, queryFn: () => getLearningRepository().load() });
}

/** Si ya hay algún tema donde poner conceptos. */
export const useHasTopics = (): boolean => (useLearning().data?.topics.length ?? 0) > 0;

/** Puntos que pasaron a "aprendido" dentro del rango (para el resumen semanal). */
export function useLearnedBetween(from: string, to: string): number | undefined {
  const { data } = useLearning();
  return data?.items.filter((i) => i.status === 2 && isBetween(dayOf(i.updatedAt), from, to)).length;
}

/**
 * Lo que hiciste un día de aprendizaje: conceptos y proyectos marcados, y notas libres.
 * Con `block`, solo lo de ese bloque (cada bloque de aprendizaje del día tiene lo suyo).
 */
export function useStudyDay(date: string, block?: StudyBlockRef) {
  const { data } = useLearning();
  const logs = useQuery({ queryKey: learningKeys.day(date), queryFn: () => getLearningRepository().studyDay(date) });
  const notes = useQuery({ queryKey: learningKeys.notes(date), queryFn: () => getLearningRepository().notesOn(date) });
  if (!data || !logs.data || !notes.data) return undefined;
  const mine = <T extends { blockId?: string | undefined }>(list: T[]) => (block ? list.filter((x) => belongsToBlock(x, block.id, block.first)) : list);
  const entries = mine(logs.data).flatMap((log) => {
    const described = describeStudyLog(log, data);
    return described ? [{ log, ...described }] : [];
  });
  const dayNotes = mine(notes.data);
  return { entries, notes: dayNotes, done: entries.length > 0 || dayNotes.length > 0 };
}

/** Qué bloques de aprendizaje del día ya tienen algo anotado (para marcarlos solos en Hoy y en el calendario). */
export function useStudyDoneBlocks(date: string, blockIds: string[]): ReadonlySet<string> | undefined {
  const day = useStudyDay(date);
  if (!day) return undefined;
  const done = new Set<string>();
  blockIds.forEach((id, i) => {
    const has = (x: { blockId?: string | undefined }) => belongsToBlock(x, id, i === 0);
    if (day.entries.some((e) => has(e.log)) || day.notes.some(has)) done.add(id);
  });
  return done;
}

/** Todo lo anotado en Hoy, de cualquier día: para saber qué ya se vio y en qué se estuvo. */
export function useStudyLogs(): StudyLog[] | undefined {
  return useQuery({ queryKey: [...learningKeys.all, "logs"], queryFn: () => getLearningRepository().studyBetween("0000-01-01", "9999-12-31") }).data;
}

/** Marcar o desmarcar un concepto o un proyecto como hecho ese día. */
export function useToggleStudy(date: string, block?: StudyBlockRef) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ target, refId }: { target: StudyLog["target"]; refId: string }) => getLearningRepository().toggleStudy(date, target, refId, { block }),
    onSuccess: () => client.invalidateQueries({ queryKey: learningKeys.all }),
  });
}

/** Tildar una idea como hecha ese día (o dejarla pendiente). Con bloque, queda anotada también en Hoy. */
export function useToggleIdea(date: string, block?: StudyBlockRef) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, taskId, done }: { projectId: string; taskId: string; done: boolean }) => getLearningRepository().setIdeaDone(date, projectId, taskId, done, block),
    onSuccess: () => client.invalidateQueries({ queryKey: learningKeys.all }),
  });
}

/** Anotar algo que hiciste en un proyecto y no estaba en sus ideas: queda ahí, ya hecho, y en el día. */
export function useAddDoneIdea(date: string, block?: StudyBlockRef) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ projectId, text }: { projectId: string; text: string }) => {
      const repo = getLearningRepository();
      const task = { id: newId(), text, done: false };
      await repo.updateProjectTasks(projectId, (tasks) => [...tasks, task]);
      await repo.setIdeaDone(date, projectId, task.id, true, block);
    },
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
    addNote: useMutation({ mutationFn: ({ date, text, blockId }: { date: string; text: string; blockId?: string }) => repo().addNote(date, text, blockId), ...opts }),
    saveNote: useMutation({ mutationFn: (note: LearningNote) => repo().saveNote(note), ...opts }),
    deleteNote: useMutation({ mutationFn: (id: string) => repo().deleteNote(id), ...opts }),
    /** Pasar una nota del día a concepto aprendido de un tema: el día queda registrado con ese concepto. */
    noteToConcept: useMutation({
      mutationFn: async ({ note, topicId }: { note: LearningNote; topicId: string }) => {
        const item = await repo().addItem(topicId, note.text, 2);
        await repo().toggleStudy(note.date, "item", item.id, { block: note.blockId ? { id: note.blockId, first: false } : undefined });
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
    /** Varios conceptos juntos, en el orden de la lista. */
    addItems: useMutation({
      mutationFn: ({ topicId, lines }: { topicId: string; lines: ListLine[] }) => repo().addItems(topicId, lines),
      ...opts,
    }),
    saveItem: useMutation({ mutationFn: (item: TopicItem) => repo().saveItem(item), ...opts }),
    deleteItem: useMutation({ mutationFn: (id: string) => repo().deleteItem(id), ...opts }),
    addInbox: useMutation({ mutationFn: (title: string) => repo().addInbox(title), ...opts }),
    deleteInbox: useMutation({ mutationFn: (id: string) => repo().deleteInbox(id), ...opts }),
    addProject: useMutation({ mutationFn: (name: string) => repo().addProject(name), ...opts }),
    saveProject: useMutation({ mutationFn: (project: Project) => repo().saveProject(project), ...opts }),
    saveProjectOrder: useMutation({
      mutationFn: (projects: Array<Pick<Project, "id" | "position">>) => repo().saveProjectOrder(projects),
      onMutate: (changed) =>
        client.setQueryData<LearningSnapshot>(learningKeys.all, (old) =>
          old
            ? {
                ...old,
                projects: old.projects.map((p) => ({ ...p, position: changed.find((c) => c.id === p.id)?.position ?? p.position })).sort((a, b) => a.position - b.position),
              }
            : old,
        ),
      ...opts,
    }),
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
