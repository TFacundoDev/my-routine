import { createEntity, softDelete, touch } from "@/shared/domain/entity";
import { getDb } from "@/shared/infrastructure/db";
import { LocalTable } from "@/shared/infrastructure/local-table";
import { readMeta, SEED_KEYS, writeMeta } from "@/shared/infrastructure/meta";
import { activitySchema, DEFAULT_ACTIVITIES, type Activity, type ActivityDraft } from "../domain/activities";
import { englishSessionSchema, wordSchema, type EnglishSession, type Word } from "../domain/english";
import type { EnglishRepository } from "./english.repository";

const ACTIVITIES_SEEDED_KEY = SEED_KEYS.englishActivities;

export class LocalEnglishRepository implements EnglishRepository {
  private readonly sessions = new LocalTable<EnglishSession>("englishSessions", englishSessionSchema);
  private readonly wordTable = new LocalTable<Word>("words", wordSchema);
  private readonly activityTable = new LocalTable<Activity>("englishActivities", activitySchema);

  sessionsBetween(from: string, to: string): Promise<EnglishSession[]> {
    return this.sessions.between("date", from, to);
  }

  logSession(date: string, activityKey: string, minutes: number): Promise<EnglishSession> {
    return this.sessions.put(createEntity<EnglishSession>({ date, activityKey, minutes }));
  }

  async removeSessions(date: string, activityKey: string): Promise<void> {
    const sessions = await this.sessions.where("date", date);
    await Promise.all(sessions.filter((s) => s.activityKey === activityKey).map((s) => this.sessions.put(softDelete(s))));
  }

  async words(): Promise<Word[]> {
    return (await this.wordTable.all()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  saveWord(word: Word): Promise<Word> {
    return this.wordTable.put(touch(word, {}));
  }

  addWord(text: string): Promise<Word> {
    return this.wordTable.put(createEntity<Word>({ word: text.trim(), translation: "", sentence: "", learned: false }));
  }

  async deleteWord(id: string): Promise<void> {
    const word = await this.wordTable.get(id);
    if (word) await this.wordTable.put(softDelete(word));
  }

  /** Deshace un borrado lógico (para el botón "Deshacer"). */
  async restoreWord(id: string): Promise<void> {
    const row = await getDb().words.get(id);
    if (row) await getDb().words.put({ ...row, deletedAt: null, updatedAt: new Date().toISOString() });
  }

  /** La primera vez, guarda las actividades de fábrica para poder editarlas. */
  private async seedActivitiesOnce(): Promise<void> {
    if (await readMeta<boolean>(ACTIVITIES_SEEDED_KEY)) return;
    await writeMeta(ACTIVITIES_SEEDED_KEY, true);
    await this.activityTable.putMany(DEFAULT_ACTIVITIES.map((a, position) => createEntity<Activity>({ ...a, position })));
  }

  async activities(): Promise<Activity[]> {
    await this.seedActivitiesOnce();
    return (await this.activityTable.allIncludingDeleted()).sort((a, b) => a.position - b.position);
  }

  async addActivity(draft: Omit<ActivityDraft, "key">): Promise<Activity> {
    const all = await this.activities();
    const position = all.reduce((max, a) => Math.max(max, a.position), -1) + 1;
    return this.activityTable.put(createEntity<Activity>({ ...draft, key: crypto.randomUUID(), position }));
  }

  saveActivity(activity: Activity): Promise<Activity> {
    return this.activityTable.put(touch(activity, {}));
  }

  async deleteActivity(id: string): Promise<void> {
    const activity = await this.activityTable.get(id);
    if (activity) await this.activityTable.put(softDelete(activity));
  }

  async restoreActivity(id: string): Promise<void> {
    const row = await getDb().englishActivities.get(id);
    if (row) await getDb().englishActivities.put({ ...row, deletedAt: null, updatedAt: new Date().toISOString() });
  }
}
