import { createEntity, softDelete, touch } from "@/shared/domain/entity";
import { getDb, type TableName } from "@/shared/infrastructure/db";
import { LocalTable } from "@/shared/infrastructure/local-table";
import { readMeta, writeMeta } from "@/shared/infrastructure/meta";
import {
  inboxItemSchema,
  SEED_TOPICS,
  topicItemSchema,
  topicSchema,
  type InboxItem,
  type ItemStatus,
  type Topic,
  type TopicItem,
} from "../domain/learning";
import type { LearningRepository, LearningSnapshot } from "./learning.repository";

const SEEDED_KEY = "learningSeeded";
const TABLE_BY_KIND: Record<"topic" | "item" | "inbox", TableName> = { topic: "topics", item: "topicItems", inbox: "inboxItems" };

export class LocalLearningRepository implements LearningRepository {
  private readonly topics = new LocalTable<Topic>("topics", topicSchema);
  private readonly items = new LocalTable<TopicItem>("topicItems", topicItemSchema);
  private readonly inbox = new LocalTable<InboxItem>("inboxItems", inboxItemSchema);

  private async seedOnce(): Promise<void> {
    if (await readMeta<boolean>(SEEDED_KEY)) return;
    await writeMeta(SEEDED_KEY, true);
    // Cada punto se crea con un milisegundo de diferencia para conservar el orden de la lista.
    let clock = Date.now();
    for (const [position, seed] of SEED_TOPICS.entries()) {
      const topic = await this.topics.put(createEntity<Topic>({ name: seed.name, notes: "", position }));
      await this.items.putMany(
        seed.items.map(([title, status]) => createEntity<TopicItem>({ topicId: topic.id, title, status }, new Date(clock++))),
      );
    }
  }

  async load(): Promise<LearningSnapshot> {
    await this.seedOnce();
    const [topics, items, inbox] = await Promise.all([this.topics.all(), this.items.all(), this.inbox.all()]);
    return {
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

  async restore(kind: "topic" | "item" | "inbox", id: string): Promise<void> {
    const table = getDb().table_(TABLE_BY_KIND[kind]);
    const row = await table.get(id);
    if (row) await table.put({ ...row, deletedAt: null, updatedAt: new Date().toISOString() });
  }
}
