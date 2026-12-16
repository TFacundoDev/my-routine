import { createEntity, softDelete, touch } from "@/shared/domain/entity";
import { getDb, type TableName } from "@/shared/infrastructure/db";
import { LocalTable } from "@/shared/infrastructure/local-table";
import {
  inboxItemSchema,
  projectSchema,
  studyLogSchema,
  topicItemSchema,
  topicSchema,
  type InboxItem,
  type ItemStatus,
  type Project,
  type StudyLog,
  type Topic,
  type TopicItem,
} from "../domain/learning";
import type { LearningRepository, LearningSnapshot, RestorableKind } from "./learning.repository";

const TABLE_BY_KIND: Record<RestorableKind, TableName> = { topic: "topics", item: "topicItems", inbox: "inboxItems", project: "projects" };

export class LocalLearningRepository implements LearningRepository {
  private readonly topics = new LocalTable<Topic>("topics", topicSchema);
  private readonly items = new LocalTable<TopicItem>("topicItems", topicItemSchema);
  private readonly inbox = new LocalTable<InboxItem>("inboxItems", inboxItemSchema);
  private readonly projects = new LocalTable<Project>("projects", projectSchema);
  private readonly logs = new LocalTable<StudyLog>("studyLogs", studyLogSchema);

  async load(): Promise<LearningSnapshot> {
    const [topics, items, inbox, projects] = await Promise.all([this.topics.all(), this.items.all(), this.inbox.all(), this.projects.all()]);
    return {
      projects: projects.sort((a, b) => a.position - b.position),
      topics: topics.sort((a, b) => a.position - b.position),
      items: items.sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
      inbox: inbox.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    };
  }

  async addTopic(name: string): Promise<Topic> {
    const all = await this.topics.all();
    const position = all.reduce((max, t) => Math.max(max, t.position), -1) + 1;
    return this.topics.put(createEntity<Topic>({ name: name.trim(), notes: "", position }));
  }

  saveTopic(topic: Topic): Promise<Topic> {
    return this.topics.put(touch(topic, {}));
  }

  async deleteTopic(id: string): Promise<void> {
    const topic = await this.topics.get(id);
    if (topic) await this.topics.put(softDelete(topic));
  }

  addItem(topicId: string, title: string, status: ItemStatus = 0): Promise<TopicItem> {
    return this.items.put(createEntity<TopicItem>({ topicId, title: title.trim(), status }));
  }

  saveItem(item: TopicItem): Promise<TopicItem> {
    return this.items.put(touch(item, {}));
  }

  async deleteItem(id: string): Promise<void> {
    const item = await this.items.get(id);
    if (item) await this.items.put(softDelete(item));
  }

  addInbox(title: string): Promise<InboxItem> {
    return this.inbox.put(createEntity<InboxItem>({ title: title.trim() }));
  }

  async deleteInbox(id: string): Promise<void> {
    const item = await this.inbox.get(id);
    if (item) await this.inbox.put(softDelete(item));
  }

  async addProject(name: string): Promise<Project> {
    const all = await this.projects.all();
    const position = all.reduce((max, p) => Math.max(max, p.position), -1) + 1;
    return this.projects.put(createEntity<Project>({ name: name.trim(), position }));
  }

  saveProject(project: Project): Promise<Project> {
    return this.projects.put(touch(project, {}));
  }

  async deleteProject(id: string): Promise<void> {
    const project = await this.projects.get(id);
    if (project) await this.projects.put(softDelete(project));
  }

  async studyDay(date: string): Promise<StudyLog[]> {
    const logs = await this.logs.where("date", date);
    return logs.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async toggleStudy(date: string, target: StudyLog["target"], refId: string): Promise<void> {
    const existing = (await this.logs.where("date", date)).find((l) => l.target === target && l.refId === refId);
    if (existing) await this.logs.put(softDelete(existing));
    else await this.logs.put(createEntity<StudyLog>({ date, target, refId }));
  }

  async restore(kind: RestorableKind, id: string): Promise<void> {
    const table = getDb().table_(TABLE_BY_KIND[kind]);
    const row = await table.get(id);
    if (row) await table.put({ ...row, deletedAt: null, updatedAt: new Date().toISOString() });
  }
}
