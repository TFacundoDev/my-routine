import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";
import { newId } from "@/shared/lib/id";

/**
 * Rutina semanal (lunes a viernes). Cada ejercicio tiene una clave estable:
 * los registros de series se asocian a esa clave, no al nombre. Por eso
 * cambiarle el nombre o las series a un ejercicio no pierde su historial.
 */
export const measureSchema = z.enum(["reps", "seconds"]);
export type Measure = z.infer<typeof measureSchema>;

export const exerciseDefSchema = z.object({
  key: z.string().min(1),
  name: z.string().min(1),
  sets: z.number().int().min(1).max(10),
  min: z.number().int().min(1).max(300),
  max: z.number().int().min(1).max(300),
  measure: measureSchema,
  /** Kilos a sumar cuando corresponde progresar. */
  increment: z.number().min(0).max(20),
  alternatives: z.array(z.string()),
});
export type ExerciseDef = z.infer<typeof exerciseDefSchema>;

export const dayPlanSchema = z.object({
  weekday: z.number().int().min(0).max(6),
  label: z.string().min(1),
  name: z.string().min(1),
  focus: z.string().min(1),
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
  { weekday: 0, label: "Lun", name: "Lunes" },
  { weekday: 1, label: "Mar", name: "Martes" },
  { weekday: 2, label: "Mié", name: "Miércoles" },
  { weekday: 3, label: "Jue", name: "Jueves" },
  { weekday: 4, label: "Vie", name: "Viernes" },
];

/** Día de entrenamiento nuevo, sin ejercicios. */
export function trainingDay(weekday: number): DayPlan {
  const day = TRAINING_WEEKDAYS.find((d) => d.weekday === weekday) ?? TRAINING_WEEKDAYS[0]!;
  return { weekday: day.weekday, label: day.label, name: day.name, focus: "Entrenamiento", exercises: [] };
}

/**
 * Rutina de ejemplo para cualquier persona: 3 días (empuje, piernas y tirón) con ejercicios básicos.
 * No se carga sola, solo si el usuario la elige. Los ejercicios del gráfico de fuerza
 * (press banca, press militar y remo con barra) conservan su clave.
 */
export const WEEK_PLAN: DayPlan[] = [
  {
    weekday: 0,
    label: "Lun",
    name: "Lunes",
    focus: "Empuje: pecho, hombros y tríceps",
    exercises: [
      ex("mon-bench", "Press banca con barra", 3, 8, 10, ["Press banca con mancuernas", "Press de pecho en máquina", "Flexiones"], { increment: 2.5 }),
      ex("wed-db-press", "Press militar con mancuernas", 3, 8, 10, ["Press de hombro en máquina", "Press militar con barra", "Press Arnold"]),
      ex("ex-db-fly", "Aperturas con mancuernas", 3, 10, 12, ["Pec deck", "Aperturas en polea", "Cruce de poleas"], { increment: 1 }),
      ex("ex-lateral", "Elevaciones laterales", 3, 12, 15, ["Laterales en polea", "Laterales en máquina", "Laterales sentado"], { increment: 1 }),
      ex("ex-pushdown", "Extensión de tríceps en polea", 3, 10, 12, ["Tríceps con soga", "Press francés", "Fondos entre bancos"], { increment: 1 }),
    ],
  },
  {
    weekday: 2,
    label: "Mié",
    name: "Miércoles",
    focus: "Piernas y abdomen",
    exercises: [
      ex("ex-squat", "Sentadilla", 3, 8, 10, ["Sentadilla en Smith", "Prensa de piernas", "Sentadilla goblet"], { increment: 2.5 }),
      ex("ex-rdl", "Peso muerto rumano", 3, 8, 10, ["Peso muerto rumano con mancuernas", "Hip thrust", "Peso muerto con mancuernas"], { increment: 2.5 }),
      ex("ex-leg-press", "Prensa de piernas", 3, 10, 12, ["Zancadas", "Sentadilla búlgara", "Extensión de cuádriceps"]),
      ex("ex-leg-curl", "Curl femoral", 3, 10, 12, ["Curl femoral sentado", "Curl femoral con mancuerna", "Peso muerto rumano a una pierna"], { increment: 1 }),
      ex("ex-calves", "Gemelos de pie", 3, 12, 15, ["Gemelos en prensa", "Gemelos sentado", "Gemelos a una pierna"], { increment: 1 }),
      ex("ex-plank", "Plancha", 3, 30, 45, ["Plancha lateral", "Dead bug", "Crunch en el suelo"], { measure: "seconds", increment: 0 }),
    ],
  },
  {
    weekday: 4,
    label: "Vie",
    name: "Viernes",
    focus: "Tirón: espalda y bíceps",
    exercises: [
      ex("ex-pulldown", "Jalón al pecho", 3, 8, 10, ["Dominadas asistidas", "Dominadas", "Jalón con agarre cerrado"]),
      ex("tue-barbell-row", "Remo con barra", 3, 8, 10, ["Remo en máquina", "Remo en polea baja", "Remo con mancuernas en banco"], { increment: 2.5 }),
      ex("ex-db-row", "Remo con mancuerna a una mano", 3, 10, 12, ["Remo en polea a una mano", "Remo en máquina", "Remo invertido"]),
      ex("ex-face-pull", "Face pull", 3, 12, 15, ["Pájaros con mancuernas", "Reverse pec deck", "Pájaros en polea"], { increment: 1 }),
      ex("ex-db-curl", "Curl con mancuernas", 3, 10, 12, ["Curl con barra Z", "Curl en polea", "Curl concentrado"], { increment: 1 }),
      ex("ex-hammer", "Curl martillo", 3, 10, 12, ["Curl martillo con soga", "Curl inverso", "Curl alterno"], { increment: 1 }),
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

export function describeScheme(e: ExerciseDef): string {
  const range = e.min === e.max ? `${e.min}` : `${e.min} a ${e.max}`;
  return `${e.sets} series de ${range} ${e.measure === "seconds" ? "s" : "reps"}`;
}

/** Ejercicio nuevo agregado a mano, con una clave propia para su historial. */
export function newExercise(name = "Nuevo ejercicio"): ExerciseDef {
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
