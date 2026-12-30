import { createEntity, softDelete, touch } from "@/shared/domain/entity";
import { getDb, type TableName } from "@/shared/infrastructure/db";
import { LocalTable } from "@/shared/infrastructure/local-table";
import {
  inboxItemSchema,
  learningNoteSchema,
  topicCategorySchema,
  projectSchema,
  studyLogSchema,
  topicItemSchema,
  topicSchema,
  type InboxItem,
  type ItemStatus,
  type LearningNote,
  type TopicCategory,
  type Project,
  type ProjectTask,
  type StudyLog,
  type Topic,
  type TopicItem,
} from "../domain/learning";
import { belongsToBlock, markIdea, sortItems, withIdeaDays } from "../domain/learning";
import type { ListLine } from "../domain/text-list";
import type { LearningRepository, LearningSnapshot, RestorableKind, StudyBlockRef, StudyRef } from "./learning.repository";

const TABLE_BY_KIND: Record<RestorableKind, TableName> = {
  topic: "topics",
  item: "topicItems",
  inbox: "inboxItems",
  project: "projects",
  category: "topicCategories",
  note: "learningNotes",
};

export class LocalLearningRepository implements LearningRepository {
  private readonly topics = new LocalTable<Topic>("topics", topicSchema);
  private readonly items = new LocalTable<TopicItem>("topicItems", topicItemSchema);
  private readonly inbox = new LocalTable<InboxItem>("inboxItems", inboxItemSchema);
  private readonly projects = new LocalTable<Project>("projects", projectSchema);
  private readonly logs = new LocalTable<StudyLog>("studyLogs", studyLogSchema);
  private readonly categories = new LocalTable<TopicCategory>("topicCategories", topicCategorySchema);
  private readonly notes = new LocalTable<LearningNote>("learningNotes", learningNoteSchema);

  async load(): Promise<LearningSnapshot> {
    const [topics, items, inbox, projects, categories, logs] = await Promise.all([
      this.topics.all(),
      this.items.all(),
      this.inbox.all(),
      this.projects.all(),
      this.categories.all(),
      this.logs.all(),
    ]);
    return {
      categories: categories.sort((a, b) => a.position - b.position),
      projects: withIdeaDays(projects, logs).sort((a, b) => a.position - b.position),
      topics: topics.sort((a, b) => a.position - b.position),
      items: sortItems(items),
      inbox: inbox.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    };
  }

  async addTopic(name: string, categoryId: string | null = null): Promise<Topic> {
    const all = (await this.topics.all()).filter((t) => t.categoryId === categoryId);
    const position = all.reduce((max, t) => Math.max(max, t.position), -1) + 1;
    return this.topics.put(createEntity<Topic>({ name: name.trim(), notes: "", position, categoryId }));
  }

  async saveTopics(topics: Topic[]): Promise<void> {
    for (const topic of topics) await this.topics.put(touch(topic, {}));
  }

  async addCategory(name: string): Promise<TopicCategory> {
    const all = await this.categories.all();
    const position = all.reduce((max, c) => Math.max(max, c.position), -1) + 1;
    return this.categories.put(createEntity<TopicCategory>({ name: name.trim(), position }));
  }

  saveCategory(category: TopicCategory): Promise<TopicCategory> {
    return this.categories.put(touch(category, {}));
  }

  async saveCategories(categories: TopicCategory[]): Promise<void> {
    for (const category of categories) await this.categories.put(touch(category, {}));
  }

  async saveItems(items: TopicItem[]): Promise<void> {
    for (const item of items) await this.items.put(touch(item, {}));
  }

  async deleteCategory(id: string): Promise<string[]> {
    const category = await this.categories.get(id);
    if (!category) return [];
    const loose = (await this.topics.all()).filter((t) => t.categoryId === null);
    let position = loose.reduce((max, t) => Math.max(max, t.position), -1) + 1;
    const moved = (await this.topics.all()).filter((t) => t.categoryId === id);
    for (const topic of moved) await this.topics.put(touch(topic, { categoryId: null, position: position++ }));
    await this.categories.put(softDelete(category));
    return moved.map((t) => t.id);
  }

  saveTopic(topic: Topic): Promise<Topic> {
    return this.topics.put(touch(topic, {}));
  }

  async deleteTopic(id: string): Promise<void> {
    const topic = await this.topics.get(id);
    if (topic) await this.topics.put(softDelete(topic));
  }

  addItem(topicId: string, title: string, status: ItemStatus = 0): Promise<TopicItem> {
    return this.items.put(createEntity<TopicItem>({ topicId, title: title.trim(), status, position: null }));
  }

  async addItems(topicId: string, lines: ListLine[]): Promise<TopicItem[]> {
    // Sin ordenar a mano, los conceptos van por fecha: un milisegundo entre uno y otro mantiene el orden de la lista.
    const now = Date.now();
    const items = lines.map(({ text, done }, i) => createEntity<TopicItem>({ topicId, title: text, status: done ? 2 : 0, position: null }, new Date(now + i)));
    for (const item of items) await this.items.put(item);
    return items;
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
    return this.projects.put(createEntity<Project>({ name: name.trim(), position, tasks: [] }));
  }

  saveProject(project: Project): Promise<Project> {
    return this.projects.put(touch(project, {}));
  }

  async saveProjectOrder(projects: Array<Pick<Project, "id" | "position">>): Promise<void> {
    const db = getDb();
    // Sobre lo guardado: una idea anotada recién no se pierde al ordenar.
    await db.transaction("rw", db.projects, async () => {
      for (const { id, position } of projects) {
        const project = await this.projects.get(id);
        if (project) await this.projects.put(touch(project, { position }));
      }
    });
  }

  async updateProjectTasks(id: string, updater: (tasks: ProjectTask[]) => ProjectTask[]): Promise<Project | null> {
    const db = getDb();
    // En una transacción: leer y escribir juntos, para que dos cambios seguidos se apliquen uno después del otro.
    return db.transaction("rw", db.projects, async () => {
      const project = await this.projects.get(id);
      if (!project) return null;
      return this.projects.put(touch(project, { tasks: updater(project.tasks) }));
    });
  }

  async deleteProject(id: string): Promise<void> {
    const project = await this.projects.get(id);
    if (project) await this.projects.put(softDelete(project));
  }

  async studyDay(date: string): Promise<StudyLog[]> {
    const logs = await this.logs.where("date", date);
    return logs.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async toggleStudy(date: string, target: StudyLog["target"], refId: string, { block, taskId }: StudyRef = {}): Promise<void> {
    // Cada bloque tiene lo suyo: el mismo concepto en dos bloques del día son dos registros.
    const existing = (await this.logs.where("date", date)).find((l) => l.target === target && l.refId === refId && l.taskId === taskId && (block ? belongsToBlock(l, block.id, block.first) : !l.blockId));
    if (existing) await this.logs.put(softDelete(existing));
    else await this.logs.put(createEntity<StudyLog>({ date, target, refId, ...(taskId ? { taskId } : {}), ...(block ? { blockId: block.id } : {}) }));
  }

  async setIdeaDone(date: string, projectId: string, taskId: string, done: boolean, block?: StudyBlockRef): Promise<void> {
    const logs = (await this.logs.where("date", date)).filter((l) => l.refId === projectId && l.taskId === taskId);
    if (!done) await Promise.all(logs.map((l) => this.logs.put(softDelete(l))));
    else if (block && logs.length === 0) await this.logs.put(createEntity<StudyLog>({ date, target: "project", refId: projectId, taskId, blockId: block.id }));
    await this.updateProjectTasks(projectId, (tasks) => tasks.map((t) => (t.id === taskId ? markIdea(t, done ? date : null) : t)));
  }

  async notesOn(date: string): Promise<LearningNote[]> {
    const notes = await this.notes.where("date", date);
    return notes.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async notesBetween(from: string, to: string): Promise<LearningNote[]> {
    return (await this.notes.all()).filter((n) => n.date >= from && n.date <= to);
  }

  async studyBetween(from: string, to: string): Promise<StudyLog[]> {
    return (await this.logs.all()).filter((l) => l.date >= from && l.date <= to);
  }

  addNote(date: string, text: string, blockId?: string): Promise<LearningNote> {
    return this.notes.put(createEntity<LearningNote>({ date, text: text.trim(), ...(blockId ? { blockId } : {}) }));
  }

  saveNote(note: LearningNote): Promise<LearningNote> {
    return this.notes.put(touch(note, {}));
  }

  async deleteNote(id: string): Promise<void> {
    const note = await this.notes.get(id);
    if (note) await this.notes.put(softDelete(note));
  }

  async restore(kind: RestorableKind, id: string): Promise<void> {
    const table = getDb().table_(TABLE_BY_KIND[kind]);
    const row = await table.get(id);
    if (row) await table.put({ ...row, deletedAt: null, updatedAt: new Date().toISOString() });
  }
}
