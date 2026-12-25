import { plain } from "@/shared/lib/text";

/**
 * Consejos de entrenamiento: por objetivo (qué querés lograr) y por ejercicio.
 * Son pautas generales y conservadoras, no un plan médico.
 */

export type TrainingGoal = "muscle" | "strength" | "fat" | "basics";

export interface GoalTips {
  goal: TrainingGoal;
  label: string;
  intro: string;
  /** Lo importante de cada consejo (un número o una palabra) y qué significa. */
  tips: Array<{ key: string; text: string }>;
}

export const GOAL_TIPS: GoalTips[] = [
  {
    goal: "muscle",
    label: "Músculo",
    intro: "Exigilo cerca del límite, comé bien y descansá.",
    tips: [
      { key: "10–20", text: "series por semana para cada músculo, en 2 días o más" },
      { key: "1–2", text: "repeticiones de sobra al terminar cada serie" },
      { key: "6–15", text: "repeticiones en casi todos los ejercicios" },
      { key: "+ peso", text: "cuando llegás al tope de reps en todas las series" },
      { key: "1,6–2 g", text: "de proteína por kilo de peso, por día" },
      { key: "7–9 h", text: "de sueño: ahí crece el músculo" },
    ],
  },
  {
    goal: "strength",
    label: "Fuerza",
    intro: "Mucho peso en pocos ejercicios grandes.",
    tips: [
      { key: "Primero", text: "los grandes: press banca, sentadilla, remo y press militar" },
      { key: "3–6", text: "repeticiones en esos ejercicios" },
      { key: "2–3 min", text: "de descanso entre series pesadas" },
      { key: "1–3", text: "repeticiones de sobra: no llegues al fallo" },
      { key: "Repetí", text: "los mismos ejercicios cada semana: la técnica también es fuerza" },
    ],
  },
  {
    goal: "fat",
    label: "Bajar grasa",
    intro: "La comida baja la grasa; entrenar cuida el músculo.",
    tips: [
      { key: "Pesado", text: "seguí entrenando igual, así no perdés músculo" },
      { key: "De a poco", text: "comé un poco menos de lo que gastás" },
      { key: "1,6–2,2 g", text: "de proteína por kilo de peso, por día" },
      { key: "Caminá", text: "suma gasto sin cansarte para el gym" },
      { key: "Mantené", text: "los pesos: no hace falta subirlos siempre" },
    ],
  },
  {
    goal: "basics",
    label: "Básicos",
    intro: "Sirve para cualquier objetivo.",
    tips: [
      { key: "5–10 min", text: "de calentamiento, y 1 o 2 series livianas antes de la primera pesada" },
      { key: "Técnica", text: "antes que peso: si la forma se rompe, bajá la carga" },
      { key: "2–3 s", text: "para bajar el peso, sin soltarlo" },
      { key: "Anotá", text: "tus series: lo que no se mide no mejora" },
      { key: "¿Duele?", text: "si es la articulación y no el músculo, cambiá el ejercicio" },
      { key: "Semanas", text: "seguidas rinden más que un día perfecto" },
    ],
  },
];

interface ExercisePattern {
  /** Palabras del nombre que lo identifican (sin tildes, en minúscula). */
  match: RegExp;
  muscles: string;
  cues: string[];
}

// El orden importa: gana el primer patrón que coincide (ej. "curl femoral" antes que "curl").
const PATTERNS: ExercisePattern[] = [
  {
    match: /curl femoral|leg curl/,
    muscles: "Isquiotibiales (parte de atrás del muslo).",
    cues: ["Apretá la cadera contra el banco para que no se levante.", "Subí rápido y bajá lento, sin soltar el peso de golpe.", "Recorré todo el movimiento: de pierna estirada a bien flexionada."],
  },
  {
    match: /gemelo|calf/,
    muscles: "Gemelos (pantorrillas).",
    cues: ["Bajá hasta estirar bien el talón y pausá un segundo abajo.", "Subí lo más alto posible y apretá arriba.", "Evitá rebotar: el rebote hace el trabajo por el músculo."],
  },
  {
    match: /rumano|peso muerto|hip thrust|deadlift/,
    muscles: "Glúteos e isquiotibiales.",
    cues: [
      "Llevá la cadera hacia atrás como para cerrar una puerta con la cola.",
      "Espalda recta y la barra o mancuernas pegadas a las piernas.",
      "Bajá hasta sentir estiramiento atrás del muslo, no hasta el piso.",
      "Al subir, apretá los glúteos sin arquear la espalda.",
    ],
  },
  {
    match: /sentadilla|prensa|zancada|bulgara|cuadriceps|hack|squat|leg press|lunge|leg extension/,
    muscles: "Cuádriceps y glúteos.",
    cues: [
      "Pies firmes, con todo el pie apoyado; empujá desde el talón y el medio del pie.",
      "Las rodillas siguen la dirección de las puntas de los pies, sin cerrarse hacia adentro.",
      "Bajá controlado hasta donde mantengas la espalda neutra.",
      "En la prensa no despegues la cola del respaldo abajo del todo.",
    ],
  },
  {
    match: /dominada|jalon|pull-?up|chin-?up|pulldown/,
    muscles: "Dorsales (espalda ancha) y bíceps.",
    cues: [
      "Empezá el movimiento bajando los hombros, lejos de las orejas.",
      "Llevá los codos hacia abajo y atrás, hacia los bolsillos.",
      "Subí el pecho hacia la barra en lugar de estirar el cuello.",
      "Bajá completo y controlado hasta estirar los brazos.",
    ],
  },
  {
    match: /remo|\brow/,
    muscles: "Espalda media y dorsales.",
    cues: [
      "Espalda recta y el abdomen firme durante toda la serie.",
      "Tirá con los codos, no con las manos; llevalos hacia la cadera.",
      "Juntá las escápulas arriba y aguantá un instante.",
      "Si tenés que balancear el cuerpo para subir, el peso es demasiado.",
    ],
  },
  {
    match: /face pull|pajaro|reverse (pec|fly)|rear delt/,
    muscles: "Hombro de atrás y parte alta de la espalda.",
    cues: ["Usá poco peso: es un músculo chico.", "Abrí los brazos hacia los costados y atrás, sin subir los hombros.", "Pausá un segundo con los brazos abiertos."],
  },
  {
    match: /encogimiento|shrug/,
    muscles: "Trapecios.",
    cues: ["Subí los hombros derecho hacia las orejas, sin girarlos.", "Aguantá un segundo arriba.", "Brazos estirados: no flexiones los codos."],
  },
  {
    match: /plancha|dead bug|plank/,
    muscles: "Abdomen (zona media completa).",
    cues: ["Cuerpo en línea recta de la cabeza a los talones.", "Apretá abdomen y glúteos; que la cadera no se caiga.", "Respirá normal: no aguantes el aire."],
  },
  {
    match: /lateral/,
    muscles: "Hombro del costado (lo que da ancho).",
    cues: [
      "Subí los brazos hacia los costados hasta la altura de los hombros, no más.",
      "Codos apenas flexionados y guiando el movimiento.",
      "Sin balanceo: mejor menos peso y bien hecho.",
      "Bajá lento; esa parte también hace crecer.",
    ],
  },
  {
    match: /militar|hombro|arnold|shoulder press/,
    muscles: "Hombros (parte de adelante) y tríceps.",
    cues: [
      "Abdomen y glúteos apretados para no arquear la espalda.",
      "Bajá hasta la altura de la pera o un poco más abajo.",
      "Empujá hacia arriba y apenas hacia atrás, terminando sobre la cabeza.",
    ],
  },
  {
    match: /apertura|pec deck|cruce|\bfly|crossover/,
    muscles: "Pecho.",
    cues: [
      "Codos apenas flexionados y fijos, como abrazando un árbol.",
      "Abrí hasta sentir el pecho estirado, sin forzar el hombro.",
      "Juntá las manos apretando el pecho y pausá un segundo.",
    ],
  },
  {
    match: /fondo|\bdip/,
    muscles: "Pecho bajo y tríceps.",
    cues: [
      "Bajá hasta que los brazos queden más o menos en ángulo recto; no más si molesta el hombro.",
      "Inclinado hacia adelante trabaja más el pecho; derecho, más el tríceps.",
      "Hombros abajo, lejos de las orejas.",
    ],
  },
  {
    match: /triceps|frances|copa|patada|extension|skull|pushdown|kickback/,
    muscles: "Tríceps.",
    cues: ["Los codos quedan quietos: solo se mueve el antebrazo.", "Estirá el brazo por completo y apretá abajo.", "Volvé lento hasta sentir el estiramiento."],
  },
  {
    match: /press|flexion|push-?up/,
    muscles: "Pecho, hombro de adelante y tríceps.",
    cues: [
      "Juntá las escápulas y apoyalas firme en el banco antes de bajar.",
      "Codos a unos 45° del cuerpo, no abiertos en cruz.",
      "Bajá controlado hasta casi tocar el pecho y empujá con fuerza.",
      "Pies firmes en el piso y la cola apoyada en el banco.",
    ],
  },
  {
    match: /curl/,
    muscles: "Bíceps y antebrazo.",
    cues: [
      "Codos pegados al cuerpo y quietos.",
      "Sin balancear la espalda: si necesitás impulso, bajá el peso.",
      "Bajá completo y lento; la bajada cuenta tanto como la subida.",
    ],
  },
  {
    match: /crunch|elevacion|abdominal|rodillas al pecho|leg raise|knee|ab wheel|sit-?up/,
    muscles: "Abdomen.",
    cues: [
      "Pensá en acercar las costillas a la cadera, no en tirar del cuello.",
      "Movimiento controlado, sin impulso ni balanceo.",
      "Soltá el aire al subir y apretá un segundo.",
    ],
  },
];

const FALLBACK: ExercisePattern = {
  match: /.^/,
  muscles: "",
  cues: [
    "Empezá con un peso con el que hagas todas las repeticiones con buena técnica.",
    "Controlá la bajada (2–3 segundos) en lugar de dejar caer el peso.",
    "Si sentís dolor en una articulación, cambiá por una alternativa.",
  ],
};

/** Consejos de técnica para un ejercicio según su nombre. Si no se reconoce, consejos generales. */
export function exerciseTips(name: string): { muscles: string | null; cues: string[] } {
  const n = plain(name);
  const found = PATTERNS.find((p) => p.match.test(n)) ?? FALLBACK;
  return { muscles: found.muscles || null, cues: found.cues };
}
