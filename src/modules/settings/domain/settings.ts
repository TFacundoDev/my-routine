import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";
import { timeToMinutes } from "@/shared/lib/dates";

/** Qué representa un bloque del día. Define si se completa solo (inglés, gym) y a qué pestaña lleva. */
export const blockKindSchema = z.enum(["meal", "english", "gym", "run", "study", "work", "generic"]);
export type BlockKind = z.infer<typeof blockKindSchema>;

const timeSchema = z.string().regex(/^\d{1,2}:\d{2}$/);

export const blockSchema = z.object({
  id: z.string().min(1),
  time: timeSchema,
  /** Hora de fin. Sin ella, el bloque termina cuando empieza el siguiente. */
  end: timeSchema.optional(),
  title: z.string().min(1),
  kind: blockKindSchema,
});
export type Block = z.infer<typeof blockSchema>;

/** Días con horario propio en la cursada: lunes (0) a sábado (5). */
export const CLASS_DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"] as const;

export const emptyWeek = (): Block[][] => CLASS_DAYS.map(() => []);

/**
 * Una etapa de la rutina (ej. "Vacaciones", "Finales", "Cursada"). Hay una sola activa a la vez
 * y la elegís vos. De lunes a viernes usa su horario; el finde siempre usa el de finde.
 * - Mismo horario todos los días: `blocks`.
 * - Uno por día (`perDay`): `week`, de lunes a sábado. Un sábado vacío usa el finde.
 */
export const stageSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  perDay: z.boolean(),
  blocks: z.array(blockSchema),
  week: z.array(z.array(blockSchema)).length(CLASS_DAYS.length),
});
export type Stage = z.infer<typeof stageSchema>;

export const milestoneSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  label: z.string().min(1),
});
export type Milestone = z.infer<typeof milestoneSchema>;

export const themeSchema = z.enum(["light", "dark", "auto"]);
export type Theme = z.infer<typeof themeSchema>;

export const goalsSchema = z.object({
  proteinGrams: z.number().int().min(40).max(300),
  englishMinutes: z.number().int().min(5).max(300),
  restSeconds: z.number().int().min(15).max(600),
  runKm: z.number().min(0.5).max(50),
});
export type Goals = z.infer<typeof goalsSchema>;

/** Datos del cuerpo para estimar calorías y proteína. El peso sale del registro semanal de Progreso. */
export const bodyProfileSchema = z.object({
  heightCm: z.number().int().min(120).max(230),
  birthYear: z.number().int().min(1930).max(2015),
  sex: z.enum(["male", "female"]),
  activity: z.enum(["sedentary", "light", "moderate", "high"]),
  goal: z.enum(["gain", "maintain", "lose"]),
});
export type BodyProfile = z.infer<typeof bodyProfileSchema>;

const settingsShape = baseEntitySchema.extend({
  theme: themeSchema,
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
export function upgradeLegacySettings(raw: unknown, today: string = new Date().toISOString().slice(0, 10)): unknown {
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

export const settingsSchema = z.preprocess((raw) => upgradeLegacySettings(raw), settingsShape);
export type Settings = z.infer<typeof settingsShape>;

/** La configuración es un registro único: siempre tiene este id. */
export const SETTINGS_ID = "00000000-0000-4000-8000-000000000001";

/**
 * Tipo de bloque según su nombre, para que los bloques que escribís a mano también
 * se conecten con su pestaña (comidas, inglés, gym, correr). null si no se reconoce.
 */
export function inferBlockKind(title: string): BlockKind | null {
  const t = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (/desayuno|almuerzo|merienda|cena|postre/.test(t)) return "meal";
  if (/ingles|vocabulario/.test(t)) return "english";
  if (/\bgym\b|gimnasio/.test(t)) return "gym";
  if (/correr|running/.test(t)) return "run";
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
export const minutesToTime = (minutes: number) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;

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
