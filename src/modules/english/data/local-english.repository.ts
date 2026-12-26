import { createEntity, softDelete, touch } from "@/shared/domain/entity";
import { getDb } from "@/shared/infrastructure/db";
import { LocalTable } from "@/shared/infrastructure/local-table";
import { activitySchema, DEFAULT_ACTIVITIES, type Activity, type ActivityDraft } from "../domain/activities";
import { englishSessionSchema, sortWords, wordSchema, type EnglishSession, type NewWord, type Word } from "../domain/english";
import type { EnglishRepository } from "./english.repository";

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
    return sortWords(await this.wordTable.all());
  }

  saveWord(word: Word): Promise<Word> {
    return this.wordTable.put(touch(word, {}));
  }

  async saveWords(words: Word[]): Promise<void> {
    for (const word of words) await this.saveWord(word);
  }

  addWord({ word, translation = "" }: NewWord): Promise<Word> {
    return this.wordTable.put(createEntity<Word>({ word: word.trim(), translation: translation.trim(), sentence: "", learned: false, position: null }));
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

  async activities(): Promise<Activity[]> {
    return (await this.activityTable.allIncludingDeleted()).sort((a, b) => a.position - b.position);
  }

  /** Agrega las actividades sugeridas que todavía no estén (las quitadas se vuelven a agregar). */
  async addSuggestedActivities(category?: Activity["category"]): Promise<void> {
    const all = await this.activities();
    const live = new Set(all.filter((a) => a.deletedAt === null).map((a) => a.key));
    let position = all.reduce((max, a) => Math.max(max, a.position), -1);
    const missing = DEFAULT_ACTIVITIES.filter((a) => !live.has(a.key) && (category === undefined || a.category === category));
    await this.activityTable.putMany(missing.map((a) => createEntity<Activity>({ ...a, position: ++position })));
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
