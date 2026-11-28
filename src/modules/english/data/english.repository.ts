import type { EnglishSession, Word } from "../domain/english";

export interface EnglishRepository {
  sessionsBetween(from: string, to: string): Promise<EnglishSession[]>;
  logSession(date: string, activityKey: string, minutes: number): Promise<EnglishSession>;
  /** Borra lo anotado de una actividad en un día (para desmarcarla). */
  removeSessions(date: string, activityKey: string): Promise<void>;
  words(): Promise<Word[]>;
  saveWord(word: Word): Promise<Word>;
  addWord(text: string): Promise<Word>;
  deleteWord(id: string): Promise<void>;
  restoreWord(id: string): Promise<void>;
}
