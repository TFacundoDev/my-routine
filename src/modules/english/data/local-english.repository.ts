import { createEntity, softDelete, touch } from "@/shared/domain/entity";
import { getDb } from "@/shared/infrastructure/db";
import { LocalTable } from "@/shared/infrastructure/local-table";
import { englishSessionSchema, wordSchema, type EnglishSession, type Word } from "../domain/english";
import type { EnglishRepository } from "./english.repository";

export class LocalEnglishRepository implements EnglishRepository {
  private readonly sessions = new LocalTable<EnglishSession>("englishSessions", englishSessionSchema);
  private readonly wordTable = new LocalTable<Word>("words", wordSchema);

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
}
