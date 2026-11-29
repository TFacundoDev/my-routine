import type { EnglishSession } from "./english";

export type ActivityCategory = "listening" | "speaking" | "vocabulary";

export interface Activity {
  key: string;
  category: ActivityCategory;
  title: string;
  minutes: number;
  how: string;
  why: string;
}

export const CATEGORIES: Array<{ value: ActivityCategory; label: string }> = [
  { value: "listening", label: "Escuchar" },
  { value: "speaking", label: "Hablar" },
  { value: "vocabulary", label: "Vocabulario" },
];

export const ACTIVITIES: Activity[] = [
  { key: "tech-video", category: "listening", title: "Video o podcast de programación", minutes: 20, how: "Mirá un video técnico en inglés con subtítulos en inglés. Anotá con el + las palabras que no conocías.", why: "entender reuniones y tutoriales del trabajo" },
  { key: "series", category: "listening", title: "Serie con subtítulos en inglés", minutes: 25, how: "Un capítulo de algo que te guste, sin subtítulos en español.", why: "acostumbrar el oído a la velocidad real" },
  { key: "dictation", category: "listening", title: "Dictado", minutes: 15, how: "Escuchá una frase corta, pausá y escribila tal cual. Después compará.", why: "distinguir palabras que se pegan al hablar" },
  { key: "docs-aloud", category: "listening", title: "Documentación en voz alta", minutes: 15, how: "Leé en voz alta una página de la documentación de Docker o AWS.", why: "vocabulario técnico y pronunciación" },
  { key: "shadowing", category: "speaking", title: "Shadowing", minutes: 15, how: "Elegí un audio de 1 minuto y repetilo en voz alta justo detrás, imitando el ritmo.", why: "soltar la boca y sonar más natural" },
  { key: "pitch-project", category: "speaking", title: "Contá un proyecto tuyo", minutes: 15, how: "Explicá Juntada o AcáNomas en 2 minutos. Grabate y escuchate una vez.", why: "practicar la entrevista que se viene" },
  { key: "ai-chat", category: "speaking", title: "Charla por voz con Claude", minutes: 20, how: "Pedí un tema o una entrevista de práctica y hablen solo en inglés.", why: "conversar sin miedo a equivocarte" },
  { key: "exchange", category: "speaking", title: "Intercambio con una persona", minutes: 30, how: "Una llamada por Tandem o HelloTalk. Una o dos veces por semana alcanza.", why: "hablar con alguien real, que es lo que más mejora" },
  { key: "think-aloud", category: "speaking", title: "Pensar en voz alta", minutes: 10, how: "Mientras caminás o cocinás, narrá en inglés lo que hacés.", why: "formar frases rápido, sin traducir" },
  { key: "complete-words", category: "vocabulary", title: "Completar mis palabras", minutes: 10, how: "En Pendientes: traducí cada palabra y escribí una oración tuya.", why: "que las palabras se queden" },
  { key: "practice-words", category: "vocabulary", title: "Practicar mis palabras", minutes: 10, how: "Tocá Practicar y repasá las tarjetas.", why: "no olvidar lo que ya anotaste" },
  { key: "interview-phrases", category: "vocabulary", title: "Frases para entrevistas", minutes: 10, how: "Aprendé 3 frases para contar tu experiencia y tus proyectos.", why: "tener respuestas listas" },
];

export interface EnglishDay {
  minutes: number;
  goal: number;
  /** Tipos de práctica que todavía no se hicieron hoy. */
  missing: ActivityCategory[];
  /** Cumplido: llegó a la meta de minutos e hizo al menos una actividad de cada tipo. */
  complete: boolean;
  /** Actividades ya hechas hoy. */
  doneKeys: ReadonlySet<string>;
  /** Lo que se hizo, en el orden en que se anotó, con sus minutos. */
  done: Array<{ key: string; title: string; minutes: number; category: ActivityCategory | null }>;
}

export function englishDay(sessions: Pick<EnglishSession, "activityKey" | "minutes">[], goal: number): EnglishDay {
  const minutes = sessions.reduce((sum, s) => sum + s.minutes, 0);
  const done = new Set(sessions.map((s) => ACTIVITIES.find((a) => a.key === s.activityKey)?.category));
  const missing = CATEGORIES.map((c) => c.value).filter((c) => !done.has(c));
  const byKey = new Map<string, EnglishDay["done"][number]>();
  for (const s of sessions) {
    const activity = ACTIVITIES.find((a) => a.key === s.activityKey);
    const entry = byKey.get(s.activityKey) ?? { key: s.activityKey, title: activity?.title ?? s.activityKey, minutes: 0, category: activity?.category ?? null };
    byKey.set(s.activityKey, { ...entry, minutes: entry.minutes + s.minutes });
  }
  return {
    minutes,
    goal,
    missing,
    complete: minutes >= goal && missing.length === 0,
    doneKeys: new Set(sessions.map((s) => s.activityKey)),
    done: [...byKey.values()],
  };
}

export function categoryLabel(category: ActivityCategory): string {
  return CATEGORIES.find((c) => c.value === category)?.label ?? category;
}
