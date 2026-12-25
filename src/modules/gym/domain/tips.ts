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
  tips: string[];
}

export const GOAL_TIPS: GoalTips[] = [
  {
    goal: "muscle",
    label: "Build muscle",
    intro: "Muscle grows when you push it close to its limit, eat enough and rest.",
    tips: [
      "Do 10 to 20 sets per muscle each week, spread over 2 days or more.",
      "Finish each set with 1 or 2 reps left in the tank: close to failure, but with good form.",
      "Use 6 to 15 reps for most exercises.",
      "Go up slowly: once you hit the top of the rep range in every set, add weight next time.",
      "Eat a little more than you burn, and aim for about 1.6–2 g of protein per kilo of body weight a day.",
      "Sleep 7–9 hours: that's when muscle recovers and grows.",
    ],
  },
  {
    goal: "strength",
    label: "Get stronger",
    intro: "Strength comes from practicing heavy loads on a few big lifts.",
    tips: [
      "Do the big lifts (bench press, squat, row, shoulder press) at the start of the session.",
      "Use 3 to 6 reps on those lifts.",
      "Rest 2–3 minutes between heavy sets so you can perform in all of them.",
      "Don't go to failure on heavy sets: keep 1 to 3 reps in reserve.",
      "Repeat the same lifts every week: technique is part of strength too.",
    ],
  },
  {
    goal: "fat",
    label: "Lose fat, keep muscle",
    intro: "Food drives fat loss; training helps you keep your muscle.",
    tips: [
      "Keep lifting heavy: if you drop the weights too much, your body loses muscle.",
      "Eat a little less than you burn (lose it slowly, not all at once).",
      "Keep protein high, about 1.6–2.2 g per kilo, to protect your muscle.",
      "Add walks or easy cardio: you burn more without getting too tired for the gym.",
      "It's normal to perform a little worse: try to keep your weights, not always raise them.",
    ],
  },
  {
    goal: "basics",
    label: "General tips",
    intro: "What works for any goal.",
    tips: [
      "Warm up for 5–10 minutes and do 1 or 2 light sets before your first heavy lift.",
      "Form comes before weight: if your form breaks down, lower the load.",
      "Lower the weight under control (2–3 seconds) and lift it with intent.",
      "Log your sets: you can't improve what you don't measure.",
      "If an exercise hurts a joint (not just muscle fatigue), switch to an alternative.",
      "Weeks of consistency beat one perfect session.",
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
    muscles: "Hamstrings (back of the thigh).",
    cues: ["Press your hips into the bench so they don't lift.", "Lift fast and lower slowly, without dropping the weight.", "Use the full range: from straight legs to fully bent."],
  },
  {
    match: /gemelo|calf/,
    muscles: "Calves.",
    cues: ["Lower until your heels are fully stretched and pause for a second.", "Rise as high as you can and squeeze at the top.", "Don't bounce: bouncing does the work for the muscle."],
  },
  {
    match: /rumano|peso muerto|hip thrust|deadlift/,
    muscles: "Glutes and hamstrings.",
    cues: [
      "Push your hips back, as if closing a door with your backside.",
      "Keep your back straight and the weight close to your legs.",
      "Lower until you feel a stretch behind your thighs, not down to the floor.",
      "On the way up, squeeze your glutes without arching your back.",
    ],
  },
  {
    match: /sentadilla|prensa|zancada|bulgara|cuadriceps|hack|squat|leg press|lunge|leg extension/,
    muscles: "Quads and glutes.",
    cues: [
      "Keep your whole foot on the floor; push through your heel and midfoot.",
      "Your knees follow your toes and don't cave in.",
      "Lower under control as far as you can keep a neutral back.",
      "On the leg press, don't let your hips lift off the pad at the bottom.",
    ],
  },
  {
    match: /dominada|jalon|pull-?up|chin-?up|pulldown/,
    muscles: "Lats (wide back) and biceps.",
    cues: [
      "Start by pulling your shoulders down, away from your ears.",
      "Drive your elbows down and back, toward your pockets.",
      "Bring your chest to the bar instead of stretching your neck.",
      "Lower all the way, under control, until your arms are straight.",
    ],
  },
  {
    match: /remo|\brow/,
    muscles: "Mid back and lats.",
    cues: [
      "Keep your back straight and your core tight for the whole set.",
      "Pull with your elbows, not your hands; bring them toward your hips.",
      "Squeeze your shoulder blades together and hold for a moment.",
      "If you have to swing your body, it's too heavy.",
    ],
  },
  {
    match: /face pull|pajaro|reverse (pec|fly)|rear delt/,
    muscles: "Rear shoulders and upper back.",
    cues: ["Go light: it's a small muscle.", "Open your arms out and back without raising your shoulders.", "Pause for a second with your arms open."],
  },
  {
    match: /encogimiento|shrug/,
    muscles: "Traps.",
    cues: ["Raise your shoulders straight toward your ears, without rolling them.", "Hold for a second at the top.", "Keep your arms straight: don't bend your elbows."],
  },
  {
    match: /plancha|dead bug|plank/,
    muscles: "Core.",
    cues: ["Keep your body in a straight line from head to heels.", "Squeeze your abs and glutes; don't let your hips drop.", "Breathe normally: don't hold your breath."],
  },
  {
    match: /lateral/,
    muscles: "Side shoulders (they give you width).",
    cues: [
      "Raise your arms to the sides up to shoulder height, no higher.",
      "Keep your elbows slightly bent and let them lead.",
      "No swinging: less weight with good form is better.",
      "Lower slowly; that part builds muscle too.",
    ],
  },
  {
    match: /militar|hombro|arnold|shoulder press/,
    muscles: "Front shoulders and triceps.",
    cues: [
      "Squeeze your abs and glutes so you don't arch your back.",
      "Lower to chin height or slightly below.",
      "Press up and slightly back, finishing over your head.",
    ],
  },
  {
    match: /apertura|pec deck|cruce|\bfly|crossover/,
    muscles: "Chest.",
    cues: [
      "Keep your elbows slightly bent and fixed, as if hugging a tree.",
      "Open until you feel your chest stretch, without straining your shoulders.",
      "Bring your hands together, squeeze your chest and pause for a second.",
    ],
  },
  {
    match: /fondo|\bdip/,
    muscles: "Lower chest and triceps.",
    cues: [
      "Lower until your elbows are at about 90°; stop higher if your shoulder hurts.",
      "Leaning forward works more chest; staying upright, more triceps.",
      "Keep your shoulders down, away from your ears.",
    ],
  },
  {
    match: /triceps|frances|copa|patada|extension|skull|pushdown|kickback/,
    muscles: "Triceps.",
    cues: ["Keep your elbows still: only your forearms move.", "Straighten your arms fully and squeeze.", "Come back slowly until you feel the stretch."],
  },
  {
    match: /press|flexion|push-?up/,
    muscles: "Chest, front shoulders and triceps.",
    cues: [
      "Pull your shoulder blades together and press them into the bench before you lower.",
      "Keep your elbows at about 45° from your body, not straight out.",
      "Lower under control until you almost touch your chest, then push hard.",
      "Keep your feet on the floor and your hips on the bench.",
    ],
  },
  {
    match: /curl/,
    muscles: "Biceps and forearms.",
    cues: [
      "Keep your elbows still and close to your body.",
      "Don't swing your back: if you need momentum, lower the weight.",
      "Lower fully and slowly; the way down counts as much as the way up.",
    ],
  },
  {
    match: /crunch|elevacion|abdominal|rodillas al pecho|leg raise|knee|ab wheel|sit-?up/,
    muscles: "Abs.",
    cues: [
      "Think of bringing your ribs to your hips, not of pulling your neck.",
      "Move under control, without momentum or swinging.",
      "Breathe out on the way up and squeeze for a second.",
    ],
  },
];

const FALLBACK: ExercisePattern = {
  match: /.^/,
  muscles: "",
  cues: [
    "Start with a weight you can lift for every rep with good form.",
    "Control the way down (2–3 seconds) instead of dropping the weight.",
    "If a joint hurts, switch to an alternative.",
  ],
};

/** Consejos de técnica para un ejercicio según su nombre. Si no se reconoce, consejos generales. */
export function exerciseTips(name: string): { muscles: string | null; cues: string[] } {
  const n = plain(name);
  const found = PATTERNS.find((p) => p.match.test(n)) ?? FALLBACK;
  return { muscles: found.muscles || null, cues: found.cues };
}
