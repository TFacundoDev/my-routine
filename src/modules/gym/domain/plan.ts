import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";
import { newId } from "@/shared/lib/id";
import { nameInEnglish } from "./legacy-names";

/**
 * Rutina semanal (lunes a viernes). Cada ejercicio tiene una clave estable:
 * los registros de series se asocian a esa clave, no al nombre. Por eso
 * cambiarle el nombre o las series a un ejercicio no pierde su historial.
 */
export const measureSchema = z.enum(["reps", "seconds"]);
export type Measure = z.infer<typeof measureSchema>;

export const exerciseDefSchema = z.object({
  key: z.string().min(1),
  name: z.string().min(1).transform(nameInEnglish),
  sets: z.number().int().min(1).max(10),
  min: z.number().int().min(1).max(300),
  max: z.number().int().min(1).max(300),
  measure: measureSchema,
  /** Kilos a sumar cuando corresponde progresar. */
  increment: z.number().min(0).max(20),
  alternatives: z.array(z.string().transform(nameInEnglish)),
});
export type ExerciseDef = z.infer<typeof exerciseDefSchema>;

export const dayPlanSchema = z.object({
  weekday: z.number().int().min(0).max(6),
  label: z.string().min(1).transform(nameInEnglish),
  name: z.string().min(1).transform(nameInEnglish),
  focus: z.string().min(1).transform(nameInEnglish),
  exercises: z.array(exerciseDefSchema),
});
export type DayPlan = z.infer<typeof dayPlanSchema>;

/** La rutina guardada: un registro único con los días editados. */
export const routineSchema = baseEntitySchema.extend({ days: z.array(dayPlanSchema) });
export type Routine = z.infer<typeof routineSchema>;
export const ROUTINE_ID = "00000000-0000-4000-8000-000000000002";

const ex = (key: string, name: string, sets: number, min: number, max: number, alternatives: string[], opts: { measure?: Measure; increment?: number } = {}): ExerciseDef => ({
  key,
  name,
  sets,
  min,
  max,
  measure: opts.measure ?? "reps",
  increment: opts.increment ?? 2,
  alternatives,
});

/** Días en los que se puede entrenar con la rutina (lunes a viernes; el fin de semana tiene su horario). */
export const TRAINING_WEEKDAYS: ReadonlyArray<{ weekday: number; label: string; name: string }> = [
  { weekday: 0, label: "Mon", name: "Monday" },
  { weekday: 1, label: "Tue", name: "Tuesday" },
  { weekday: 2, label: "Wed", name: "Wednesday" },
  { weekday: 3, label: "Thu", name: "Thursday" },
  { weekday: 4, label: "Fri", name: "Friday" },
];

/** Día de entrenamiento nuevo, sin ejercicios. */
export function trainingDay(weekday: number): DayPlan {
  const day = TRAINING_WEEKDAYS.find((d) => d.weekday === weekday) ?? TRAINING_WEEKDAYS[0]!;
  return { weekday: day.weekday, label: day.label, name: day.name, focus: "Workout", exercises: [] };
}

/**
 * Rutina de ejemplo para cualquier persona: 3 días (empuje, piernas y tirón) con ejercicios básicos.
 * No se carga sola, solo si el usuario la elige. Los ejercicios del gráfico de fuerza
 * (press banca, press militar y remo con barra) conservan su clave.
 */
export const WEEK_PLAN: DayPlan[] = [
  {
    weekday: 0,
    label: "Mon",
    name: "Monday",
    focus: "Push: chest, shoulders & triceps",
    exercises: [
      ex("mon-bench", "Barbell bench press", 3, 8, 10, ["Dumbbell bench press", "Machine chest press", "Push-ups"], { increment: 2.5 }),
      ex("wed-db-press", "Dumbbell shoulder press", 3, 8, 10, ["Machine shoulder press", "Barbell shoulder press", "Arnold press"]),
      ex("ex-db-fly", "Dumbbell fly", 3, 10, 12, ["Pec deck", "Cable fly", "Cable crossover"], { increment: 1 }),
      ex("ex-lateral", "Lateral raise", 3, 12, 15, ["Cable lateral raise", "Machine lateral raise", "Seated lateral raise"], { increment: 1 }),
      ex("ex-pushdown", "Triceps pushdown", 3, 10, 12, ["Rope triceps pushdown", "Skull crushers", "Bench dips"], { increment: 1 }),
    ],
  },
  {
    weekday: 2,
    label: "Wed",
    name: "Wednesday",
    focus: "Legs & core",
    exercises: [
      ex("ex-squat", "Squat", 3, 8, 10, ["Smith machine squat", "Leg press", "Goblet squat"], { increment: 2.5 }),
      ex("ex-rdl", "Romanian deadlift", 3, 8, 10, ["Dumbbell Romanian deadlift", "Hip thrust", "Dumbbell deadlift"], { increment: 2.5 }),
      ex("ex-leg-press", "Leg press", 3, 10, 12, ["Lunges", "Bulgarian split squat", "Leg extension"]),
      ex("ex-leg-curl", "Leg curl", 3, 10, 12, ["Seated leg curl", "Dumbbell leg curl", "Single-leg Romanian deadlift"], { increment: 1 }),
      ex("ex-calves", "Standing calf raise", 3, 12, 15, ["Leg press calf raise", "Seated calf raise", "Single-leg calf raise"], { increment: 1 }),
      ex("ex-plank", "Plank", 3, 30, 45, ["Side plank", "Dead bug", "Floor crunch"], { measure: "seconds", increment: 0 }),
    ],
  },
  {
    weekday: 4,
    label: "Fri",
    name: "Friday",
    focus: "Pull: back & biceps",
    exercises: [
      ex("ex-pulldown", "Lat pulldown", 3, 8, 10, ["Assisted pull-ups", "Pull-ups", "Close-grip pulldown"]),
      ex("tue-barbell-row", "Barbell row", 3, 8, 10, ["Machine row", "Seated cable row", "Chest-supported dumbbell row"], { increment: 2.5 }),
      ex("ex-db-row", "One-arm dumbbell row", 3, 10, 12, ["One-arm cable row", "Machine row", "Inverted row"]),
      ex("ex-face-pull", "Face pull", 3, 12, 15, ["Dumbbell rear delt fly", "Reverse pec deck", "Cable rear delt fly"], { increment: 1 }),
      ex("ex-db-curl", "Dumbbell curl", 3, 10, 12, ["EZ-bar curl", "Cable curl", "Concentration curl"], { increment: 1 }),
      ex("ex-hammer", "Hammer curl", 3, 10, 12, ["Rope hammer curl", "Reverse curl", "Alternating curl"], { increment: 1 }),
    ],
  },
];

export function planForWeekday(weekday: number, days: DayPlan[]): DayPlan | undefined {
  return days.find((p) => p.weekday === weekday);
}

/** El próximo día de la rutina después de un día de la semana (0 = lunes), dando la vuelta a la semana. */
export function nextPlanAfter(weekday: number, days: DayPlan[]): DayPlan | undefined {
  const sorted = [...days].sort((a, b) => a.weekday - b.weekday);
  return sorted.find((p) => p.weekday > weekday) ?? sorted[0];
}

export function findExercise(key: string, days: DayPlan[]): ExerciseDef | undefined {
  for (const day of days) {
    const found = day.exercises.find((e) => e.key === key);
    if (found) return found;
  }
  return undefined;
}

/**
 * Ejercicios para el gráfico de fuerza en Progreso: el primero de cada día de tu rutina
 * (suele ser el principal), sin repetir y hasta tres.
 */
export function keyLifts(days: ReadonlyArray<Pick<DayPlan, "exercises">>): Array<{ key: string; label: string }> {
  const lifts: Array<{ key: string; label: string }> = [];
  for (const day of days) {
    const first = day.exercises[0];
    if (first && !lifts.some((l) => l.key === first.key)) lifts.push({ key: first.key, label: first.name });
  }
  return lifts.slice(0, 3);
}

/** Ejercicio nuevo agregado a mano, con una clave propia para su historial. */
export function newExercise(name = "New exercise"): ExerciseDef {
  return { key: newId(), name, sets: 3, min: 8, max: 12, measure: "reps", increment: 2, alternatives: [] };
}

/**
 * Cambios sobre un ejercicio de la rutina, con sus reglas:
 * el mínimo de repeticiones nunca supera al máximo, y si se cambia el nombre
 * las alternativas sugeridas dejan de aplicar.
 */
export function editExercise(exercise: ExerciseDef, patch: Partial<Pick<ExerciseDef, "name" | "sets" | "min" | "max">>): ExerciseDef {
  const next = { ...exercise, ...patch };
  if (patch.name !== undefined && patch.name !== exercise.name) next.alternatives = [];
  next.sets = Math.min(10, Math.max(1, next.sets));
  if (next.min > next.max) {
    if (patch.min !== undefined) next.max = next.min;
    else next.min = next.max;
  }
  return next;
}
