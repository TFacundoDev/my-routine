import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";

/** Qué representa un bloque del día. Define si se completa solo y qué hace el modo liviano. */
export const blockKindSchema = z.enum(["meal", "english", "gym", "run", "study", "work", "generic"]);
export type BlockKind = z.infer<typeof blockKindSchema>;

export const blockSchema = z.object({
  id: z.string().min(1),
  time: z.string().regex(/^\d{1,2}:\d{2}$/),
  title: z.string().min(1),
  kind: blockKindSchema,
  /** Si sigue apareciendo en el modo "día liviano". */
  minimal: z.boolean(),
});
export type Block = z.infer<typeof blockSchema>;

export const scheduleKeySchema = z.enum(["semester", "vacation", "weekend"]);
export type ScheduleKey = z.infer<typeof scheduleKeySchema>;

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
  calendar: z.object({
    /** Último día de cursada: desde el día siguiente se usa el horario de vacaciones. */
    semesterEndsOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    milestones: z.array(milestoneSchema),
  }),
  hiddenFoods: z.array(z.string()),
  backupReminder: z.boolean(),
});
export type Settings = z.infer<typeof settingsSchema>;

/** La configuración es un registro único: siempre tiene este id. */
export const SETTINGS_ID = "00000000-0000-4000-8000-000000000001";

export const SCHEDULE_LABELS: Record<ScheduleKey, string> = {
  semester: "Semestre",
  vacation: "Vacaciones",
  weekend: "Finde",
};
