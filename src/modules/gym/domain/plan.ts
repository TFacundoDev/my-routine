/**
 * Rutina semanal (lunes a viernes). Cada ejercicio tiene una clave estable:
 * los registros de series se asocian a esa clave, no al nombre.
 */
export type Measure = "reps" | "seconds";

export interface ExerciseDef {
  key: string;
  name: string;
  sets: number;
  min: number;
  max: number;
  measure: Measure;
  /** Kilos a sumar cuando corresponde progresar. */
  increment: number;
  alternatives: string[];
}

export interface DayPlan {
  weekday: number;
  label: string;
  name: string;
  focus: string;
  exercises: ExerciseDef[];
}

const ex = (
  key: string,
  name: string,
  sets: number,
  min: number,
  max: number,
  alternatives: string[],
  opts: { measure?: Measure; increment?: number } = {},
): ExerciseDef => ({
  key,
  name,
  sets,
  min,
  max,
  measure: opts.measure ?? "reps",
  increment: opts.increment ?? 2,
  alternatives,
});

export const WEEK_PLAN: DayPlan[] = [
  {
    weekday: 0,
    label: "Lun",
    name: "Lunes",
    focus: "Pecho y tríceps",
    exercises: [
      ex("mon-bench", "Press banca con barra", 4, 6, 8, ["Press banca con mancuernas", "Press de pecho en máquina", "Flexiones con peso"], { increment: 2.5 }),
      ex("mon-incline-db", "Press inclinado con mancuernas", 3, 8, 10, ["Press inclinado en máquina", "Press inclinado con barra", "Press inclinado en Smith"]),
      ex("mon-cable-fly", "Aperturas en polea", 3, 12, 15, ["Pec deck", "Aperturas con mancuernas", "Cruce de poleas bajo"], { increment: 1 }),
      ex("mon-dips", "Fondos en paralelas", 3, 8, 12, ["Press cerrado con barra", "Fondos en máquina", "Fondos entre bancos"]),
      ex("mon-pushdown", "Extensión de tríceps en polea", 3, 10, 12, ["Extensión con soga", "Copa con mancuerna", "Patada de tríceps"], { increment: 1 }),
      ex("mon-cable-crunch", "Crunch en polea", 3, 12, 15, ["Crunch en el suelo", "Crunch en máquina", "Elevación de piernas"]),
    ],
  },
  {
    weekday: 1,
    label: "Mar",
    name: "Martes",
    focus: "Espalda y bíceps",
    exercises: [
      ex("tue-pullups", "Dominadas", 4, 8, 10, ["Jalón al pecho", "Dominadas asistidas", "Jalón con agarre neutro"], { increment: 2.5 }),
      ex("tue-barbell-row", "Remo con barra", 3, 8, 10, ["Remo en máquina", "Remo en polea baja", "Remo con mancuernas"], { increment: 2.5 }),
      ex("tue-one-arm-row", "Remo a una mano", 3, 10, 10, ["Remo en polea a una mano", "Remo en máquina unilateral", "Remo invertido"]),
      ex("tue-face-pull", "Face pull", 3, 12, 15, ["Pájaros con mancuernas", "Reverse pec deck", "Pájaros en polea"], { increment: 1 }),
      ex("tue-barbell-curl", "Curl con barra", 3, 8, 10, ["Curl con mancuernas", "Curl con barra Z", "Curl en polea"]),
      ex("tue-hammer-curl", "Curl martillo", 3, 10, 12, ["Curl con soga", "Curl cruzado", "Curl martillo en banco"]),
    ],
  },
  {
    weekday: 2,
    label: "Mié",
    name: "Miércoles",
    focus: "Hombros, trapecios y abdomen",
    exercises: [
      ex("wed-db-press", "Press militar con mancuernas", 4, 6, 8, ["Press de hombro en máquina", "Press militar con barra", "Press Arnold"]),
      ex("wed-lateral", "Elevaciones laterales", 4, 12, 15, ["Laterales en polea", "Laterales en máquina", "Laterales sentado"], { increment: 1 }),
      ex("wed-rear-delt", "Pájaros", 3, 12, 15, ["Reverse pec deck", "Face pull", "Pájaros en polea"], { increment: 1 }),
      ex("wed-shrugs", "Encogimientos con mancuernas", 4, 10, 12, ["Encogimientos con barra", "Encogimientos en máquina", "Encogimientos en Smith"], { increment: 2.5 }),
      ex("wed-hanging-raise", "Elevación de piernas colgado", 3, 10, 15, ["Elevación en banco", "Crunch inverso", "Rodillas al pecho"]),
      ex("wed-plank", "Plancha", 3, 40, 60, ["Plancha lateral", "Plancha sobre rodillas", "Dead bug"], { measure: "seconds", increment: 0 }),
    ],
  },
  {
    weekday: 3,
    label: "Jue",
    name: "Jueves",
    focus: "Piernas",
    exercises: [
      ex("thu-squat", "Sentadilla", 4, 6, 8, ["Sentadilla en Smith", "Sentadilla hack", "Prensa"], { increment: 2.5 }),
      ex("thu-rdl", "Peso muerto rumano", 3, 8, 10, ["Rumano con mancuernas", "Curl femoral", "Hip thrust"], { increment: 2.5 }),
      ex("thu-leg-press", "Prensa", 3, 10, 12, ["Zancadas con mancuernas", "Sentadilla búlgara", "Extensión de cuádriceps"], { increment: 5 }),
      ex("thu-leg-curl", "Curl femoral", 3, 10, 12, ["Curl femoral de pie", "Curl femoral sentado", "Rumano con mancuernas"]),
      ex("thu-calves", "Gemelos", 3, 12, 15, ["Gemelos en prensa", "Gemelos sentado", "Gemelos con mancuerna"], { increment: 2.5 }),
      ex("thu-ab-wheel", "Rueda abdominal", 3, 8, 12, ["Crunch en polea", "Plancha", "Elevación de piernas"], { increment: 0 }),
    ],
  },
  {
    weekday: 4,
    label: "Vie",
    name: "Viernes",
    focus: "Brazos, pecho y hombro",
    exercises: [
      ex("fri-incline-bench", "Press inclinado con barra", 3, 8, 8, ["Press inclinado en máquina", "Press inclinado con mancuernas", "Press inclinado en Smith"], { increment: 2.5 }),
      ex("fri-lateral", "Elevaciones laterales", 3, 15, 15, ["Laterales en polea", "Laterales en máquina", "Laterales sentado"], { increment: 1 }),
      ex("fri-incline-curl", "Curl inclinado con mancuernas", 3, 10, 10, ["Curl en banco Scott", "Curl con barra", "Curl en polea"]),
      ex("fri-skullcrusher", "Press francés", 3, 10, 10, ["Extensión en polea alta", "Copa con mancuerna", "Fondos entre bancos"]),
      ex("fri-cable-curl", "Curl en polea", 3, 12, 12, ["Curl con mancuernas", "Curl con barra Z", "Curl concentrado"], { increment: 1 }),
      ex("fri-rope-pushdown", "Tríceps con soga", 3, 12, 12, ["Extensión con barra en polea", "Patada de tríceps", "Fondos en máquina"], { increment: 1 }),
    ],
  },
];

export function planForWeekday(weekday: number): DayPlan | undefined {
  return WEEK_PLAN.find((p) => p.weekday === weekday);
}

export function findExercise(key: string): ExerciseDef | undefined {
  for (const day of WEEK_PLAN) {
    const found = day.exercises.find((e) => e.key === key);
    if (found) return found;
  }
  return undefined;
}

/** Ejercicios de referencia para el gráfico de fuerza en Progreso. */
export const KEY_LIFTS = [
  { key: "mon-bench", label: "Press banca" },
  { key: "wed-db-press", label: "Press militar" },
  { key: "tue-barbell-row", label: "Remo con barra" },
] as const;

export function describeScheme(e: ExerciseDef): string {
  const range = e.min === e.max ? `${e.min}` : `${e.min} a ${e.max}`;
  return `${e.sets} series de ${range} ${e.measure === "seconds" ? "s" : "reps"}`;
}
