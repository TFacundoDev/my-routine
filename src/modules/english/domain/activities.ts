import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";
import type { EnglishSession } from "./english";

export const activityCategorySchema = z.enum(["listening", "speaking", "writing", "vocabulary"]);
export type ActivityCategory = z.infer<typeof activityCategorySchema>;

/** Actividad de práctica. Se puede crear, editar o quitar desde Ajustes → Inglés. */
export const activitySchema = baseEntitySchema.extend({
  /** Identifica la actividad en lo anotado cada día; no cambia aunque se edite el nombre. */
  key: z.string().min(1),
  category: activityCategorySchema,
  title: z.string().min(1),
  minutes: z.number().int().positive(),
  how: z.string(),
  why: z.string(),
  position: z.number().int(),
});
export type Activity = z.infer<typeof activitySchema>;

/** Lo que define una actividad, sin los datos de guardado. */
export type ActivityDraft = Pick<Activity, "key" | "category" | "title" | "minutes" | "how" | "why">;

export const CATEGORIES: Array<{ value: ActivityCategory; label: string }> = [
  { value: "listening", label: "Escuchar" },
  { value: "speaking", label: "Hablar" },
  { value: "writing", label: "Escribir" },
  { value: "vocabulary", label: "Vocabulario" },
];

/** Actividades sugeridas: no se cargan solas, solo si el usuario las pide. */
export const DEFAULT_ACTIVITIES: ActivityDraft[] = [
  { key: "tech-video", category: "listening", title: "Video o podcast de un tema que te guste", minutes: 20, how: "Mirá un video o escuchá un podcast en inglés, con subtítulos en inglés. Anotá con el + las palabras que no conocías.", why: "entender el inglés real, sobre cosas que te interesan" },
  { key: "series", category: "listening", title: "Serie con subtítulos en inglés", minutes: 25, how: "Un capítulo de algo que te guste, sin subtítulos en español.", why: "acostumbrar el oído a la velocidad real" },
  { key: "dictation", category: "listening", title: "Dictado", minutes: 15, how: "Escuchá una frase corta, pausá y escribila tal cual. Después compará.", why: "distinguir palabras que se pegan al hablar" },
  { key: "docs-aloud", category: "listening", title: "Leer en voz alta", minutes: 15, how: "Leé en voz alta un artículo o una página en inglés de algo que te interese.", why: "vocabulario y pronunciación" },
  { key: "shadowing", category: "speaking", title: "Shadowing", minutes: 15, how: "Elegí un audio de 1 minuto y repetilo en voz alta justo detrás, imitando el ritmo.", why: "soltar la boca y sonar más natural" },
  { key: "pitch-project", category: "speaking", title: "Contá algo tuyo", minutes: 15, how: "Explicá en 2 minutos a qué te dedicás, un proyecto o cómo fue tu día. Grabate y escuchate una vez.", why: "hablar con fluidez de vos mismo" },
  { key: "ai-chat", category: "speaking", title: "Charla por voz con una IA", minutes: 20, how: "Elegí un tema o pedí una entrevista de práctica y hablen solo en inglés.", why: "conversar sin miedo a equivocarte" },
  { key: "exchange", category: "speaking", title: "Intercambio con una persona", minutes: 30, how: "Una llamada por Tandem o HelloTalk. Una o dos veces por semana alcanza.", why: "hablar con alguien real, que es lo que más mejora" },
  { key: "think-aloud", category: "speaking", title: "Pensar en voz alta", minutes: 10, how: "Mientras caminás o cocinás, narrá en inglés lo que hacés.", why: "formar frases rápido, sin traducir" },
  { key: "write-day", category: "writing", title: "Contá tu día por escrito", minutes: 15, how: "Escribí 5 oraciones sobre lo que hiciste hoy. Después pedile a una IA que te las corrija y explique cada error.", why: "armar oraciones sin apuro y ver tus errores" },
  { key: "write-words", category: "writing", title: "Oraciones con mis palabras", minutes: 10, how: "Elegí 6 palabras de Mis palabras y escribí una oración nueva con cada una.", why: "usar las palabras, no solo reconocerlas" },
  { key: "write-chat", category: "writing", title: "Chat escrito con una IA", minutes: 15, how: "Elegí un tema y conversá por escrito solo en inglés. Pedí que marque tus errores al final.", why: "escribir rápido, como en un trabajo" },
  { key: "complete-words", category: "vocabulary", title: "Completar mis palabras", minutes: 10, how: "En Mis palabras → Incompletas: traducí cada palabra y escribí una oración tuya.", why: "que las palabras se queden" },
  { key: "practice-words", category: "vocabulary", title: "Practicar mis palabras", minutes: 10, how: "Tocá el botón de abajo a la derecha y elegí Flashcards.", why: "no olvidar lo que ya anotaste" },
  { key: "interview-phrases", category: "vocabulary", title: "Frases útiles", minutes: 10, how: "Aprendé 3 frases que te sirvan: para presentarte, para el trabajo o para viajar.", why: "tener respuestas listas" },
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

export function categoryLabel(category: ActivityCategory): string {
  return CATEGORIES.find((c) => c.value === category)?.label ?? category;
}
