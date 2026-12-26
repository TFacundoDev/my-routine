import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";
import { t } from "@/shared/i18n";
import type { EnglishSession } from "./english";
import { activityText } from "./activity-texts";

const activityCategorySchema = z.enum(["listening", "speaking", "writing", "vocabulary"]);
export type ActivityCategory = z.infer<typeof activityCategorySchema>;

/** Actividad de práctica. Se puede crear, editar o quitar desde Ajustes → Inglés. */
export const activitySchema = baseEntitySchema.extend({
  /** Identifica la actividad en lo anotado cada día; no cambia aunque se edite el nombre. */
  key: z.string().min(1),
  category: activityCategorySchema,
  title: z.string().min(1).transform(activityText),
  minutes: z.number().int().positive(),
  how: z.string().transform(activityText),
  why: z.string().transform(activityText),
  position: z.number().int(),
});
export type Activity = z.infer<typeof activitySchema>;

/** Lo que define una actividad, sin los datos de guardado. */
export type ActivityDraft = Pick<Activity, "key" | "category" | "title" | "minutes" | "how" | "why">;

export const CATEGORIES: Array<{ value: ActivityCategory; label: string }> = [
  { value: "listening", label: t("Listen") },
  { value: "speaking", label: t("Speak") },
  { value: "writing", label: t("Write") },
  { value: "vocabulary", label: t("Words") },
];

/** Actividades sugeridas: no se cargan solas, solo si el usuario las pide. */
export const DEFAULT_ACTIVITIES: ActivityDraft[] = [
  { key: "tech-video", category: "listening", title: activityText("A video or podcast you like"), minutes: 20, how: activityText("Watch a video or listen to a podcast in English, with English subtitles. Save the words you didn't know with the + button."), why: activityText("understand real English about things you care about") },
  { key: "series", category: "listening", title: activityText("A series with English subtitles"), minutes: 25, how: activityText("One episode of something you enjoy, without Spanish subtitles."), why: activityText("get used to real speed") },
  { key: "dictation", category: "listening", title: activityText("Dictation"), minutes: 15, how: activityText("Listen to a short sentence, pause, and write down exactly what you heard. Then compare."), why: activityText("tell apart words that run together") },
  { key: "docs-aloud", category: "listening", title: activityText("Read aloud"), minutes: 15, how: activityText("Read an article or a page aloud, in English, about something you're interested in."), why: activityText("vocabulary and pronunciation") },
  { key: "shadowing", category: "speaking", title: activityText("Shadowing"), minutes: 15, how: activityText("Choose a 1-minute audio and repeat it aloud just behind the speaker, copying the rhythm."), why: activityText("loosen up and sound more natural") },
  { key: "pitch-project", category: "speaking", title: activityText("Talk about yourself"), minutes: 15, how: activityText("In 2 minutes, explain what you do, a project, or how your day went. Record yourself and listen once."), why: activityText("speak fluently about yourself") },
  { key: "ai-chat", category: "speaking", title: activityText("Voice chat with an AI"), minutes: 20, how: activityText("Choose a topic or ask for a practice interview, and speak only English."), why: activityText("talk without being afraid of mistakes") },
  { key: "exchange", category: "speaking", title: activityText("Language exchange"), minutes: 30, how: activityText("A call on Tandem or HelloTalk. Once or twice a week is enough."), why: activityText("talk to a real person, which helps the most") },
  { key: "think-aloud", category: "speaking", title: activityText("Think aloud"), minutes: 10, how: activityText("While you walk or cook, describe in English what you're doing."), why: activityText("build sentences fast, without translating") },
  { key: "write-day", category: "writing", title: activityText("Write about your day"), minutes: 15, how: activityText("Write 5 sentences about what you did today. Then ask an AI to correct them and explain each mistake."), why: activityText("build sentences at your own pace and see your mistakes") },
  { key: "write-words", category: "writing", title: activityText("Sentences with my words"), minutes: 10, how: activityText("Choose 6 of your words and write a new sentence with each one."), why: activityText("use the words, not just recognize them") },
  { key: "write-chat", category: "writing", title: activityText("Text chat with an AI"), minutes: 15, how: activityText("Choose a topic and chat in writing, only in English. Ask it to point out your mistakes at the end."), why: activityText("write fast, like at work") },
  { key: "complete-words", category: "vocabulary", title: activityText("Complete my words"), minutes: 10, how: activityText("In the English tab → Incomplete: translate each word and write your own sentence."), why: activityText("make the words stick") },
  { key: "practice-words", category: "vocabulary", title: activityText("Practice my words"), minutes: 10, how: activityText("In the English tab, tap Play on the deck."), why: activityText("remember what you've saved") },
  { key: "interview-phrases", category: "vocabulary", title: activityText("Useful phrases"), minutes: 10, how: activityText("Learn 3 phrases you can use: to introduce yourself, at work or when traveling."), why: activityText("have answers ready") },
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
