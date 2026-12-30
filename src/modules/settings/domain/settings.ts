import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";
import { bilingual, LANGUAGES, t } from "@/shared/i18n";
import { isWeekend, timeToMinutes, WEEKDAYS_LONG, weekdayIndex, type DateKey } from "@/shared/lib/dates";
import { plain } from "@/shared/lib/text";

/**
 * La acción de un bloque: qué hace en Hoy (abrir el gym, inglés, elegir comida, anotar km…).
 * Se elige a mano y no depende del nombre. "generic" = sin acción, solo recordatorio.
 */
export const blockKindSchema = z.enum(["meal", "english", "gym", "run", "study", "generic"]);
export type BlockKind = z.infer<typeof blockKindSchema>;

/** Qué comida es un bloque de comida. Mismos valores que el módulo de comida. */
export const mealSlotSchema = z.enum(["breakfast", "lunch", "snack", "dinner", "dessert"]);
export type MealSlot = z.infer<typeof mealSlotSchema>;

/** Acciones que puede tener un bloque (las mismas en tu horario y en lo que agregás a un día). */
export const BLOCK_ACTIONS: Array<{ value: BlockKind; label: string; hint: string }> = [
  { value: "generic", label: t("None"), hint: t("Just a reminder: you check it off yourself.") },
  { value: "gym", label: t("Gym"), hint: t("Shows today's workout and completes when you finish the exercises.") },
  { value: "english", label: t("English"), hint: t("Shows your English activities and completes when you reach the daily minutes.") },
  { value: "meal", label: t("Meal"), hint: t("Lets you choose what to eat, and completes when you do.") },
  { value: "run", label: t("Run"), hint: t("Asks how many km you ran when you check it off.") },
  { value: "study", label: t("Learning"), hint: t("Lets you log what you did: a concept or a project. Completes when you log it.") },
];

export const MEAL_SLOTS: Array<{ value: MealSlot; label: string }> = [
  { value: "breakfast", label: t("Breakfast") },
  { value: "lunch", label: t("Lunch") },
  { value: "snack", label: t("Snack") },
  { value: "dinner", label: t("Dinner") },
  { value: "dessert", label: t("Dessert") },
];

/** Nombres que pone la app en un horario nuevo. */
export const suggestedName = bilingual({
  "My schedule": "Mi horario",
  Breakfast: "Desayuno",
  Lunch: "Almuerzo",
  Snack: "Merienda",
  Dinner: "Cena",
  "Dinner & dessert": "Cena y postre",
  English: "Inglés",
  Learning: "Aprender",
  Run: "Correr",
  College: "Facultad",
  Study: "Estudiar",
});

const timeSchema = z.string().regex(/^\d{1,2}:\d{2}$/);

const blockShape = z.object({
  id: z.string().min(1),
  time: timeSchema,
  /** Hora de fin. Sin ella, el bloque termina cuando empieza el siguiente. */
  end: timeSchema.optional(),
  /** Nombre libre: no cambia lo que hace el bloque. */
  title: z.string().min(1),
  kind: blockKindSchema,
  /** Solo en bloques de comida: cuál de las comidas del día es. */
  meal: mealSlotSchema.optional(),
});

/**
 * Pasa los bloques guardados antes de poder elegir la acción:
 * - "Trabajo" ya no existe como acción: queda sin acción.
 * - A las comidas se les fija cuál comida es, según el nombre que tenían.
 */
function upgradeLegacyBlock(raw: unknown): unknown {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return raw;
  const b = raw as Record<string, unknown>;
  if (b.kind === "work") return { ...b, kind: "generic" };
  if (b.kind === "meal" && b.meal === undefined && typeof b.title === "string") {
    const meal = inferMealSlot(b.title);
    return meal ? { ...b, meal } : b;
  }
  return b;
}

/** Los bloques que armó la app (se reconocen por su id) llevan el nombre en el idioma elegido; los tuyos, el que les pusiste. */
const madeByApp = (id: string) => /^(c|s|sw)-/.test(id);

export const blockSchema = z.preprocess(
  upgradeLegacyBlock,
  blockShape.transform((block) => (madeByApp(block.id) ? { ...block, title: suggestedName(block.title) } : block)),
);
export type Block = z.infer<typeof blockShape>;

/** Días con horario propio en la cursada: lunes (0) a sábado (5). */
export const CLASS_DAYS: readonly string[] = WEEKDAYS_LONG.slice(0, 6).map((day) => day.slice(0, 3));

export const emptyWeek = (): Block[][] => CLASS_DAYS.map(() => []);

/**
 * Una etapa de la rutina (ej. "Vacaciones", "Finales", "Cursada"). Hay una sola activa a la vez
 * y la elegís vos. De lunes a viernes usa su horario; el finde siempre usa el de finde.
 * - Mismo horario todos los días: `blocks`.
 * - Uno por día (`perDay`): `week`, de lunes a sábado. Un sábado vacío usa el finde.
 */
const stageSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).transform(suggestedName),
  perDay: z.boolean(),
  blocks: z.array(blockSchema),
  week: z.array(z.array(blockSchema)).length(CLASS_DAYS.length),
});
export type Stage = z.infer<typeof stageSchema>;

const milestoneKindSchema = z.enum(["exam", "project", "birthday", "other"]);
export type MilestoneKind = z.infer<typeof milestoneKindSchema>;

const milestoneSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** Hora opcional (ej. el horario de un final). */
  time: timeSchema.optional(),
  label: z.string().min(1),
  /** Categoría. Las anotadas antes de que existieran no la tienen: se deduce del nombre. */
  kind: milestoneKindSchema.optional(),
});
export type Milestone = z.infer<typeof milestoneSchema>;

const themeSchema = z.enum(["light", "dark", "auto"]);
export type Theme = z.infer<typeof themeSchema>;
/** Dónde se guarda el tema para aplicarlo antes del primer pintado. */
export const THEME_STORAGE_KEY = "my-routine:theme";

export const goalsSchema = z.object({
  proteinGrams: z.number().int().min(40).max(300),
  englishMinutes: z.number().int().min(5).max(300),
  restSeconds: z.number().int().min(15).max(600),
  runKm: z.number().min(0.5).max(50),
});
export type Goals = z.infer<typeof goalsSchema>;

/** Datos del cuerpo para estimar calorías y proteína. El peso sale del registro semanal de Progreso. */
const bodyProfileSchema = z.object({
  heightCm: z.number().int().min(120).max(230),
  birthYear: z.number().int().min(1930).max(2015),
  sex: z.enum(["male", "female"]),
  activity: z.enum(["sedentary", "light", "moderate", "high"]),
  goal: z.enum(["gain", "maintain", "lose"]),
});
export type BodyProfile = z.infer<typeof bodyProfileSchema>;

const settingsShape = baseEntitySchema.extend({
  theme: themeSchema,
  /** El idioma de toda la app. Sin elegir: el del dispositivo en una cuenta nueva, inglés en las de antes. */
  language: z.enum(LANGUAGES).optional(),
  goals: goalsSchema,
  schedules: z.object({
    weekend: z.array(blockSchema),
  }),
  stages: z.array(stageSchema).min(1),
  /** La etapa que se usa ahora de lunes a viernes. */
  activeStageId: z.string().min(1),
  calendar: z.object({
    milestones: z.array(milestoneSchema),
  }),
  hiddenFoods: z.array(z.string()),
  backupReminder: z.boolean(),
  profile: bodyProfileSchema.nullable().default(null),
  /** Versión del arreglo de etapas ya aplicado. Evita repetirlo (ej. volver a crear Cursada si la borrás). */
  stagesRevision: z.number().int().default(1),
  /**
   * Guía de primer uso: "pending" en una cuenta nueva hasta que se termina o se saltea.
   * Las configuraciones guardadas antes de existir la guía no la muestran.
   */
  onboarding: z.enum(["pending", "done"]).default("done"),
});

/** Ids de las etapas que se crean al pasar del formato viejo. */
export const LEGACY_STAGE_IDS = {
  vacation: "00000000-0000-4000-8000-000000000002",
  semester: "00000000-0000-4000-8000-000000000003",
  classes: "00000000-0000-4000-8000-000000000004",
} as const;

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const asBlocks = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/**
 * Pasa los ajustes guardados con el formato viejo (horarios por fecha) al de etapas:
 * "Vacaciones", "Fin de año" y "Cursada" pasan a ser etapas, y queda activa
 * la que se usaba en la fecha de hoy.
 */
function upgradeLegacySettings(raw: unknown, today: string = new Date().toISOString().slice(0, 10)): unknown {
  if (!isObject(raw) || !isObject(raw.schedules) || "stages" in raw) return raw;
  const { semester, vacation, weekend } = raw.schedules;
  const calendar = isObject(raw.calendar) ? raw.calendar : {};
  const { semesterEndsOn, classSeason, ...restCalendar } = calendar;
  const classWeek = Array.isArray(raw.classWeek) && raw.classWeek.length === CLASS_DAYS.length ? raw.classWeek : emptyWeek();
  const hasClasses = classWeek.some((d) => asBlocks(d).length > 0);

  type LegacyStage = { id: string; name: string; perDay: boolean; blocks: unknown[]; week: unknown[] };
  const stages: LegacyStage[] = [{ id: LEGACY_STAGE_IDS.vacation, name: "Vacaciones", perDay: false, blocks: asBlocks(vacation), week: emptyWeek() }];
  if (asBlocks(semester).length > 0) stages.push({ id: LEGACY_STAGE_IDS.semester, name: "Fin de año", perDay: false, blocks: asBlocks(semester), week: emptyWeek() });
  if (hasClasses) stages.push({ id: LEGACY_STAGE_IDS.classes, name: "Cursada", perDay: true, blocks: [], week: classWeek });

  const inClasses =
    hasClasses &&
    isObject(classSeason) &&
    typeof classSeason.startsOn === "string" &&
    typeof classSeason.endsOn === "string" &&
    classSeason.startsOn <= today &&
    today <= classSeason.endsOn;
  const inSemester = typeof semesterEndsOn === "string" && today <= semesterEndsOn && stages.some((s) => s.id === LEGACY_STAGE_IDS.semester);
  const activeStageId = inClasses ? LEGACY_STAGE_IDS.classes : inSemester ? LEGACY_STAGE_IDS.semester : LEGACY_STAGE_IDS.vacation;

  const { classWeek: _classWeek, ...rest } = raw;
  return {
    ...rest,
    schedules: { weekend: weekend ?? [] },
    stages,
    activeStageId,
    calendar: restCalendar,
  };
}

/** La etapa activa; si el id no existe (por ejemplo, se borró), la primera. */
export function currentStage(settings: Pick<Settings, "stages" | "activeStageId">): Stage {
  return settings.stages.find((s) => s.id === settings.activeStageId) ?? (settings.stages[0] as Stage);
}

/** Horario de una etapa para un día de lunes (0) a sábado (5). */
export function stageBlocks(stage: Stage, weekday: number): Block[] {
  return stage.perDay ? (stage.week[weekday] ?? []) : weekday < 5 ? stage.blocks : [];
}

/** Bloques que tocan en una fecha: los de la etapa activa o, si es fin de semana sin bloques, los del finde. */
export function blocksForDate(date: DateKey, settings: Pick<Settings, "schedules" | "stages" | "activeStageId">): Block[] {
  const weekday = weekdayIndex(date);
  const blocks = weekday <= 5 ? stageBlocks(currentStage(settings), weekday) : [];
  return !isWeekend(date) || blocks.length > 0 ? blocks : settings.schedules.weekend;
}

/** Última versión del arreglo de etapas. Las configuraciones nuevas ya nacen con ella. */
export const STAGES_REVISION = 2;

/** Etapa "Cursada" de fábrica: un horario base para días de facultad. */
function cursadaStage(id: string = LEGACY_STAGE_IDS.classes): Stage {
  const b = (key: string, time: string, title: string, kind: BlockKind, meal?: MealSlot): Block =>
    meal ? { id: `c-${key}`, time, title, kind, meal } : { id: `c-${key}`, time, title, kind };
  return {
    id,
    name: "Cursada",
    perDay: false,
    week: emptyWeek(),
    blocks: [
      b("breakfast", "7:00", "Desayuno", "meal", "breakfast"),
      b("english", "7:30", "Inglés", "english"),
      b("class", "8:00", "Facultad", "study"),
      b("lunch", "12:30", "Almuerzo", "meal", "lunch"),
      b("study", "14:30", "Estudiar", "study"),
      b("snack", "15:45", "Merienda", "meal", "snack"),
      b("dad", "16:00", "Ayudar a papá", "generic"),
      b("gym", "19:15", "Gym", "gym"),
      b("dinner", "21:00", "Cena y postre", "meal", "dinner"),
    ],
  };
}

/**
 * Arreglo de etapas (se aplica una sola vez): "Fin de año" pasa a llamarse "Libre"
 * y, si no hay ninguna etapa "Cursada", se agrega la de fábrica.
 */
export function upgradeStages(raw: unknown): unknown {
  if (!isObject(raw) || !Array.isArray(raw.stages)) return raw;
  if (typeof raw.stagesRevision === "number" && raw.stagesRevision >= STAGES_REVISION) return raw;
  const nameOf = (st: unknown) => (isObject(st) && typeof st.name === "string" ? plain(st.name.trim()) : "");
  const stages = raw.stages.map((st) => (isObject(st) && nameOf(st) === "fin de ano" ? { ...st, name: "Libre" } : st));
  if (!stages.some((st) => nameOf(st) === "cursada")) {
    const idTaken = stages.some((st) => isObject(st) && st.id === LEGACY_STAGE_IDS.classes);
    stages.push(cursadaStage(idTaken ? "00000000-0000-4000-8000-000000000006" : LEGACY_STAGE_IDS.classes));
  }
  return { ...raw, stages, stagesRevision: STAGES_REVISION };
}

export const settingsSchema = z.preprocess((raw) => upgradeStages(upgradeLegacySettings(raw)), settingsShape);
export type Settings = z.infer<typeof settingsShape>;

/** La configuración es un registro único: siempre tiene este id. */
export const SETTINGS_ID = "00000000-0000-4000-8000-000000000001";

/** Cuál comida sugiere un nombre ("Cena liviana" → cena). null si no se reconoce. */
export function inferMealSlot(title: string): MealSlot | null {
  const t = plain(title);
  if (/desayuno|breakfast/.test(t)) return "breakfast";
  if (/almuerzo|lunch/.test(t)) return "lunch";
  if (/merienda|snack/.test(t)) return "snack";
  if (/cena|dinner/.test(t)) return "dinner";
  if (/postre|dessert/.test(t)) return "dessert";
  return null;
}

/**
 * Acción sugerida para un bloque nuevo según su nombre. Es solo una sugerencia:
 * una vez que el bloque tiene acción, renombrarlo no la cambia. null si no se reconoce.
 */
export function inferBlockKind(title: string): BlockKind | null {
  const t = plain(title);
  if (/desayuno|almuerzo|merienda|cena|postre|breakfast|lunch|snack|dinner|dessert/.test(t)) return "meal";
  if (/ingles|vocabulario|english|vocabulary/.test(t)) return "english";
  if (/\bgym\b|gimnasio|workout/.test(t)) return "gym";
  if (/correr|\brun(ning)?\b/.test(t)) return "run";
  if (/estudi|aprender|stud(y|ies)|learn|programming/.test(t)) return "study";
  return null;
}

/** Bloques ordenados por hora. */
export function sortBlocks(blocks: Block[]): Block[] {
  return [...blocks].sort((a, b) => (timeToMinutes(a.time) ?? 0) - (timeToMinutes(b.time) ?? 0));
}

/** Intercambia los horarios (inicio y fin) de dos bloques al arrastrar uno sobre otro, y vuelve a ordenar. */
export function swapBlockTimes(blocks: Block[], idA: string, idB: string): Block[] {
  const a = blocks.find((b) => b.id === idA);
  const b = blocks.find((x) => x.id === idB);
  if (!a || !b) return blocks;
  const slot = (x: Block, from: Block): Block => {
    const { end: _end, ...rest } = x;
    return from.end ? { ...rest, time: from.time, end: from.end } : { ...rest, time: from.time };
  };
  return sortBlocks(blocks.map((x) => (x.id === idA ? slot(x, b) : x.id === idB ? slot(x, a) : x)));
}

const MAX_MINUTE = 23 * 60 + 59;
const minutesToTime = (minutes: number) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;

/**
 * Hora de fin de cada bloque (en el mismo orden que la lista ordenada por hora):
 * la que tiene cargada o, si no, cuando empieza el siguiente; el último dura una hora.
 */
export function resolveEnds(sorted: ReadonlyArray<{ time: string; end?: string | undefined }>): string[] {
  return sorted.map((b, i) => {
    if (b.end) return b.end;
    const start = timeToMinutes(b.time) ?? 0;
    const next = sorted
      .slice(i + 1)
      .map((x) => timeToMinutes(x.time) ?? 0)
      .find((m) => m > start);
    return minutesToTime(next ?? Math.min(start + 60, MAX_MINUTE));
  });
}

/** Una hora de fin válida es posterior al inicio. */
export function isValidEnd(start: string, end: string): boolean {
  const s = timeToMinutes(start);
  const e = timeToMinutes(end);
  return s !== null && e !== null && e > s;
}

/** Hora para un bloque nuevo: cuando termina el último, para que aparezca al final. */
export function nextBlockTime(blocks: Block[]): string {
  const sorted = sortBlocks(blocks);
  const last = sorted.at(-1);
  if (!last) return "12:00";
  const end = timeToMinutes(resolveEnds(sorted).at(-1) ?? last.time) ?? 12 * 60;
  return minutesToTime(Math.min(end, 23 * 60 + 30));
}

/** "8:05" → "08:05" para el campo de hora; y al revés para guardar. */
export const padTime = (time: string) => time.padStart(5, "0");
export const unpadTime = (time: string) => time.replace(/^0(\d:)/, "$1");
