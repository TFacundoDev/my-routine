import type { InboxItem, ItemStatus, Project, StudyLog, Topic, TopicItem } from "../domain/learning";

export interface LearningSnapshot {
  topics: Topic[];
  items: TopicItem[];
  inbox: InboxItem[];
  projects: Project[];
}

export type RestorableKind = "topic" | "item" | "inbox" | "project";

export interface LearningRepository {
  load(): Promise<LearningSnapshot>;
  addTopic(name: string): Promise<Topic>;
  saveTopic(topic: Topic): Promise<Topic>;
  deleteTopic(id: string): Promise<void>;
  addItem(topicId: string, title: string, status?: ItemStatus): Promise<TopicItem>;
  saveItem(item: TopicItem): Promise<TopicItem>;
  deleteItem(id: string): Promise<void>;
  addInbox(title: string): Promise<InboxItem>;
  deleteInbox(id: string): Promise<void>;
  addProject(name: string): Promise<Project>;
  saveProject(project: Project): Promise<Project>;
  deleteProject(id: string): Promise<void>;
  /** Lo que se hizo de aprendizaje en un día. */
  studyDay(date: string): Promise<StudyLog[]>;
  /** Anota o desanota algo hecho en el día (si ya estaba, lo quita). */
  toggleStudy(date: string, target: StudyLog["target"], refId: string): Promise<void>;
  /** Deshace un borrado lógico de cualquier entidad del módulo. */
  restore(kind: RestorableKind, id: string): Promise<void>;
}
