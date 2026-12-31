import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";
import { t } from "@/shared/i18n";
import { newId } from "@/shared/lib/id";
import { routineName } from "./routine-names";

/**
 * Rutina semanal (lunes a viernes). Cada ejercicio tiene una clave estable:
 * los registros de series se asocian a esa clave, no al nombre. Por eso
 * cambiarle el nombre o las series a un ejercicio no pierde su historial.
 */
const measureSchema = z.enum(["reps", "seconds"]);
type Measure = z.infer<typeof measureSchema>;

const exerciseDefSchema = z.object({
  key: z.string().min(1),
  name: z.string().min(1).transform(routineName),
  sets: z.number().int().min(1).max(10),
  min: z.number().int().min(1).max(300),
  max: z.number().int().min(1).max(300),
  measure: measureSchema,
  /** Kilos a sumar cuando corresponde progresar. */
  increment: z.number().min(0).max(20),
  alternatives: z.array(z.string().transform(routineName)),
});
export type ExerciseDef = z.infer<typeof exerciseDefSchema>;

const dayPlanSchema = z.object({
  weekday: z.number().int().min(0).max(6),
  label: z.string().min(1).transform(routineName),
  name: z.string().min(1).transform(routineName),
  focus: z.string().min(1).transform(routineName),
  exercises: z.array(exerciseDefSchema),
});
export type DayPlan = z.infer<typeof dayPlanSchema>;

/** La rutina guardada: un registro único con los días editados. */
export const routineSchema = baseEntitySchema.extend({ days: z.array(dayPlanSchema) });
export type Routine = z.infer<typeof routineSchema>;
export const ROUTINE_ID = "00000000-0000-4000-8000-000000000002";

const ex = (key: string, name: string, sets: number, min: number, max: number, alternatives: string[], opts: { measure?: Measure; increment?: number } = {}): ExerciseDef => ({
  key,
  name: routineName(name),
  sets,
  min,
  max,
  measure: opts.measure ?? "reps",
  increment: opts.increment ?? 2,
  alternatives: alternatives.map(routineName),
});

/** Días en los que se puede entrenar con la rutina (lunes a viernes; el fin de semana tiene su horario). */
export const TRAINING_WEEKDAYS: ReadonlyArray<{ weekday: number; label: string; name: string }> = [
  { weekday: 0, label: routineName("Mon"), name: routineName("Monday") },
  { weekday: 1, label: routineName("Tue"), name: routineName("Tuesday") },
  { weekday: 2, label: routineName("Wed"), name: routineName("Wednesday") },
  { weekday: 3, label: routineName("Thu"), name: routineName("Thursday") },
  { weekday: 4, label: routineName("Fri"), name: routineName("Friday") },
];

/** Día de entrenamiento nuevo, sin ejercicios. */
export function trainingDay(weekday: number): DayPlan {
  const day = TRAINING_WEEKDAYS.find((d) => d.weekday === weekday) ?? TRAINING_WEEKDAYS[0]!;
  return { weekday: day.weekday, label: day.label, name: day.name, focus: routineName("Workout"), exercises: [] };
}

/**
 * Rutina de ejemplo para cualquier persona: 3 días (empuje, piernas y tirón) con ejercicios básicos.
 * No se carga sola, solo si el usuario la elige. Los ejercicios del gráfico de fuerza
 * (press banca, press militar y remo con barra) conservan su clave.
 */
export const WEEK_PLAN: DayPlan[] = [
  {
    weekday: 0,
    label: routineName("Mon"),
    name: routineName("Monday"),
    focus: routineName("Push: chest, shoulders & triceps"),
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
    label: routineName("Wed"),
    name: routineName("Wednesday"),
    focus: routineName("Legs & core"),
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
    label: routineName("Fri"),
    name: routineName("Friday"),
    focus: routineName("Pull: back & biceps"),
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

/** Pasa el entrenamiento de un día a otro. Si ese día ya tenía uno, cambian de lugar; si no, el primero queda libre. */
export function moveDay(days: DayPlan[], from: number, to: number): DayPlan[] {
  const moving = planForWeekday(from, days);
  if (!moving || from === to) return days;
  const place = (day: DayPlan, weekday: number): DayPlan => ({ ...trainingDay(weekday), focus: day.focus, exercises: day.exercises });
  const other = planForWeekday(to, days);
  const rest = days.filter((d) => d.weekday !== from && d.weekday !== to);
  return [...rest, place(moving, to), ...(other ? [place(other, from)] : [])].sort((a, b) => a.weekday - b.weekday);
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

/** Ejercicio nuevo agregado a mano, con una clave propia para su historial. */
export function newExercise(name = t("New exercise")): ExerciseDef {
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

/** Por cuáles se puede cambiar un ejercicio, sin el que se hace ahora: el de la rutina y sus parecidos. */
export function exerciseOptions(exercise: ExerciseDef, current: string): string[] {
  return [exercise.name, ...exercise.alternatives].filter((name) => name !== current);
}

/**
 * Lo que pasa al guardar otro nombre en un ejercicio. Si es uno de sus parecidos queda como reemplazo: el de la rutina
 * se recuerda para poder volver y cada uno conserva sus propios kilos. Si es otro, se renombra. `current` es el que se
 * hacía: sin cambiarlo, todo queda como estaba.
 */
export function changeExerciseName(exercise: ExerciseDef, name: string, current: string): { exercise: ExerciseDef; replacement: string | null } {
  if (name !== exercise.name && (name === current || exercise.alternatives.includes(name))) return { exercise, replacement: name };
  return { exercise: editExercise(exercise, { name }), replacement: null };
}

/** Qué se entrena ese día, en corto: "Empuje: pecho y tríceps" es "Pecho y tríceps". null si no tiene un nombre propio. */
export function shortFocus({ focus }: Pick<DayPlan, "focus">): string | null {
  if (focus === routineName("Workout")) return null;
  const text = focus.slice(focus.indexOf(":") + 1).trim() || focus;
  return text.charAt(0).toUpperCase() + text.slice(1);
}
