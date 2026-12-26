import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";
import type { EnglishSession } from "./english";
import { textInEnglish } from "./legacy-texts";

const activityCategorySchema = z.enum(["listening", "speaking", "writing", "vocabulary"]);
export type ActivityCategory = z.infer<typeof activityCategorySchema>;

/** Actividad de práctica. Se puede crear, editar o quitar desde Ajustes → Inglés. */
export const activitySchema = baseEntitySchema.extend({
  /** Identifica la actividad en lo anotado cada día; no cambia aunque se edite el nombre. */
  key: z.string().min(1),
  category: activityCategorySchema,
  title: z.string().min(1).transform(textInEnglish),
  minutes: z.number().int().positive(),
  how: z.string().transform(textInEnglish),
  why: z.string().transform(textInEnglish),
  position: z.number().int(),
});
export type Activity = z.infer<typeof activitySchema>;

/** Lo que define una actividad, sin los datos de guardado. */
export type ActivityDraft = Pick<Activity, "key" | "category" | "title" | "minutes" | "how" | "why">;

export const CATEGORIES: Array<{ value: ActivityCategory; label: string }> = [
  { value: "listening", label: "Listen" },
  { value: "speaking", label: "Speak" },
  { value: "writing", label: "Write" },
  { value: "vocabulary", label: "Words" },
];

/** Actividades sugeridas: no se cargan solas, solo si el usuario las pide. */
export const DEFAULT_ACTIVITIES: ActivityDraft[] = [
  { key: "tech-video", category: "listening", title: "A video or podcast you like", minutes: 20, how: "Watch a video or listen to a podcast in English, with English subtitles. Save the words you didn't know with the + button.", why: "understand real English about things you care about" },
  { key: "series", category: "listening", title: "A series with English subtitles", minutes: 25, how: "One episode of something you enjoy, without Spanish subtitles.", why: "get used to real speed" },
  { key: "dictation", category: "listening", title: "Dictation", minutes: 15, how: "Listen to a short sentence, pause, and write down exactly what you heard. Then compare.", why: "tell apart words that run together" },
  { key: "docs-aloud", category: "listening", title: "Read aloud", minutes: 15, how: "Read an article or a page aloud, in English, about something you're interested in.", why: "vocabulary and pronunciation" },
  { key: "shadowing", category: "speaking", title: "Shadowing", minutes: 15, how: "Choose a 1-minute audio and repeat it aloud just behind the speaker, copying the rhythm.", why: "loosen up and sound more natural" },
  { key: "pitch-project", category: "speaking", title: "Talk about yourself", minutes: 15, how: "In 2 minutes, explain what you do, a project, or how your day went. Record yourself and listen once.", why: "speak fluently about yourself" },
  { key: "ai-chat", category: "speaking", title: "Voice chat with an AI", minutes: 20, how: "Choose a topic or ask for a practice interview, and speak only English.", why: "talk without being afraid of mistakes" },
  { key: "exchange", category: "speaking", title: "Language exchange", minutes: 30, how: "A call on Tandem or HelloTalk. Once or twice a week is enough.", why: "talk to a real person, which helps the most" },
  { key: "think-aloud", category: "speaking", title: "Think aloud", minutes: 10, how: "While you walk or cook, describe in English what you're doing.", why: "build sentences fast, without translating" },
  { key: "write-day", category: "writing", title: "Write about your day", minutes: 15, how: "Write 5 sentences about what you did today. Then ask an AI to correct them and explain each mistake.", why: "build sentences at your own pace and see your mistakes" },
  { key: "write-words", category: "writing", title: "Sentences with my words", minutes: 10, how: "Choose 6 of your words and write a new sentence with each one.", why: "use the words, not just recognize them" },
  { key: "write-chat", category: "writing", title: "Text chat with an AI", minutes: 15, how: "Choose a topic and chat in writing, only in English. Ask it to point out your mistakes at the end.", why: "write fast, like at work" },
  { key: "complete-words", category: "vocabulary", title: "Complete my words", minutes: 10, how: "In the English tab → Incomplete: translate each word and write your own sentence.", why: "make the words stick" },
  { key: "practice-words", category: "vocabulary", title: "Practice my words", minutes: 10, how: "In the English tab, tap Play on the deck.", why: "remember what you've saved" },
  { key: "interview-phrases", category: "vocabulary", title: "Useful phrases", minutes: 10, how: "Learn 3 phrases you can use: to introduce yourself, at work or when traveling.", why: "have answers ready" },
];

export interface EnglishDay {
  minutes: number;
  goal: number;
  /** Tipos de práctica que todavía no se hicieron hoy. */
  missing: ActivityCategory[];
  /** Tipos de práctica con al menos una actividad hecha hoy. */
  doneCategories: ReadonlySet<ActivityCategory>;
  /** Cumplido: llegó a la meta de minutos e hizo al menos una actividad de cada tipo. */
  complete: boolean;
  /** Actividades ya hechas hoy. */
  doneKeys: ReadonlySet<string>;
  /** Lo que se hizo, en el orden en que se anotó, con sus minutos. */
  done: Array<{ key: string; title: string; minutes: number; category: ActivityCategory | null }>;
}

/**
 * Cómo va el inglés del día. `activities` incluye las quitadas, para mostrar el nombre de lo que ya se hizo;
 * solo los tipos que tienen alguna actividad vigente cuentan como pendientes.
 */
export function englishDay(
  sessions: Pick<EnglishSession, "activityKey" | "minutes">[],
  goal: number,
  activities: ReadonlyArray<Pick<Activity, "key" | "category" | "title" | "deletedAt">>,
): EnglishDay {
  const minutes = sessions.reduce((sum, s) => sum + s.minutes, 0);
  const done = new Set(sessions.map((s) => activities.find((a) => a.key === s.activityKey)?.category));
  const available = new Set(activities.filter((a) => a.deletedAt === null).map((a) => a.category));
  const missing = CATEGORIES.map((c) => c.value).filter((c) => available.has(c) && !done.has(c));
  const byKey = new Map<string, EnglishDay["done"][number]>();
  for (const s of sessions) {
    const activity = activities.find((a) => a.key === s.activityKey);
    const entry = byKey.get(s.activityKey) ?? { key: s.activityKey, title: activity?.title ?? s.activityKey, minutes: 0, category: activity?.category ?? null };
    byKey.set(s.activityKey, { ...entry, minutes: entry.minutes + s.minutes });
  }
  return {
    minutes,
    goal,
    missing,
    doneCategories: new Set([...done].filter((c): c is ActivityCategory => c !== undefined)),
    complete: minutes >= goal && missing.length === 0,
    doneKeys: new Set(sessions.map((s) => s.activityKey)),
    done: [...byKey.values()],
  };
}
