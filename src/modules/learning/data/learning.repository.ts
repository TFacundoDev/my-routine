import type { InboxItem, ItemStatus, Topic, TopicItem } from "../domain/learning";

export interface LearningSnapshot {
  topics: Topic[];
  items: TopicItem[];
  inbox: InboxItem[];
}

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
  /** Deshace un borrado lógico de cualquier entidad del módulo. */
  restore(kind: "topic" | "item" | "inbox", id: string): Promise<void>;
}
