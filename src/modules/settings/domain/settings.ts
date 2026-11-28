import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";

/** Qué representa un bloque del día. Define si se completa solo (inglés, gym) y a qué pestaña lleva. */
export const blockKindSchema = z.enum(["meal", "english", "gym", "run", "study", "work", "generic"]);
export type BlockKind = z.infer<typeof blockKindSchema>;

export const blockSchema = z.object({
  id: z.string().min(1),
  time: z.string().regex(/^\d{1,2}:\d{2}$/),
  title: z.string().min(1),
  kind: blockKindSchema,
});
export type Block = z.infer<typeof blockSchema>;

export const scheduleKeySchema = z.enum(["semester", "vacation", "weekend"]);
export type ScheduleKey = z.infer<typeof scheduleKeySchema>;

/** Días con horario propio en la cursada: lunes (0) a sábado (5). */
export const CLASS_DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"] as const;

const emptyClassWeek = (): Block[][] => CLASS_DAYS.map(() => []);

export const classSeasonSchema = z.object({
  startsOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endsOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type ClassSeason = z.infer<typeof classSeasonSchema>;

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

export const settingsSchema = baseEntitySchema.extend({
  theme: themeSchema,
  goals: goalsSchema,
  schedules: z.object({
    semester: z.array(blockSchema),
    vacation: z.array(blockSchema),
    weekend: z.array(blockSchema),
  }),
  /** Horario de cursada: un listado de bloques por día, de lunes a sábado. */
  classWeek: z.array(z.array(blockSchema)).length(CLASS_DAYS.length).default(emptyClassWeek),
  calendar: z.object({
    /** Último día de cursada: desde el día siguiente se usa el horario de vacaciones. */
    semesterEndsOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    milestones: z.array(milestoneSchema),
    /** Fechas de la cursada. Sin fechas, el horario de cursada no se usa. */
    classSeason: classSeasonSchema.nullable().default(null),
  }),
  hiddenFoods: z.array(z.string()),
  backupReminder: z.boolean(),
});
export type Settings = z.infer<typeof settingsSchema>;

/** La configuración es un registro único: siempre tiene este id. */
export const SETTINGS_ID = "00000000-0000-4000-8000-000000000001";

export const SCHEDULE_LABELS: Record<ScheduleKey, string> = {
  semester: "Fin de año",
  vacation: "Vacaciones",
  weekend: "Finde",
};

/**
 * Tipo de bloque según su nombre, para que los bloques que escribís a mano también
 * se conecten con su pestaña (comidas, inglés, gym, correr). null si no se reconoce.
 */
export function inferBlockKind(title: string): BlockKind | null {
  const t = title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (/desayuno|almuerzo|merienda|cena|postre/.test(t)) return "meal";
  if (/ingles|vocabulario/.test(t)) return "english";
  if (/\bgym\b|gimnasio/.test(t)) return "gym";
  if (/correr|running/.test(t)) return "run";
  return null;
}
