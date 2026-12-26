import type { Activity, ActivityDraft } from "../domain/activities";
import type { EnglishSession, NewWord, Word } from "../domain/english";

export interface EnglishRepository {
  sessionsBetween(from: string, to: string): Promise<EnglishSession[]>;
  logSession(date: string, activityKey: string, minutes: number): Promise<EnglishSession>;
  /** Borra lo anotado de una actividad en un día (para desmarcarla). */
  removeSessions(date: string, activityKey: string): Promise<void>;
  words(): Promise<Word[]>;
  saveWord(word: Word): Promise<Word>;
  /** Guarda varias juntas (al reordenarlas). */
  saveWords(words: Word[]): Promise<void>;
  addWord(word: NewWord): Promise<Word>;
  deleteWord(id: string): Promise<void>;
  restoreWord(id: string): Promise<void>;
  /** Actividades de práctica, incluidas las quitadas (tienen `deletedAt`). */
  activities(): Promise<Activity[]>;
  addSuggestedActivities(category?: Activity["category"]): Promise<void>;
  addActivity(draft: Omit<ActivityDraft, "key">): Promise<Activity>;
  saveActivity(activity: Activity): Promise<Activity>;
  deleteActivity(id: string): Promise<void>;
  restoreActivity(id: string): Promise<void>;
}
