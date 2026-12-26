import { t } from "@/shared/i18n";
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
    label: t("Muscle"),
    intro: t("Push it close to its limit, eat well and rest."),
    tips: [
      { key: "10–20", text: t("sets a week for each muscle, over 2 days or more") },
      { key: "1–2", text: t("reps left in the tank at the end of each set") },
      { key: "6–15", text: t("reps in almost every exercise") },
      { key: t("+ weight"), text: t("once you hit the top of the rep range in every set") },
      { key: t("1.6–2 g"), text: t("of protein per kilo of body weight, a day") },
      { key: "7–9 h", text: t("of sleep: that's when muscle grows") },
    ],
  },
  {
    goal: "strength",
    label: t("Strength"),
    intro: t("Heavy weights on a few big lifts."),
    tips: [
      { key: t("First"), text: t("the big ones: bench press, squat, row and shoulder press") },
      { key: "3–6", text: t("reps on those lifts") },
      { key: "2–3 min", text: t("of rest between heavy sets") },
      { key: "1–3", text: t("reps left in the tank: don't go to failure") },
      { key: t("Repeat"), text: t("the same lifts every week: technique is strength too") },
    ],
  },
  {
    goal: "fat",
    label: t("Lose fat"),
    intro: t("Food drives fat loss; training protects your muscle."),
    tips: [
      { key: t("Heavy"), text: t("keep lifting the same, so you don't lose muscle") },
      { key: t("Slowly"), text: t("eat a little less than you burn") },
      { key: t("1.6–2.2 g"), text: t("of protein per kilo of body weight, a day") },
      { key: t("Walk"), text: t("it burns more without tiring you for the gym") },
      { key: t("Maintain|weights"), text: t("your weights: you don't always need to go up") },
    ],
  },
  {
    goal: "basics",
    label: t("Basics"),
    intro: t("Good for any goal."),
    tips: [
      { key: "5–10 min", text: t("to warm up, plus 1 or 2 light sets before the first heavy one") },
      { key: t("Form"), text: t("before weight: if your form breaks down, lower the load") },
      { key: "2–3 s", text: t("to lower the weight, without dropping it") },
      { key: t("Log it"), text: t("every set: you can't improve what you don't measure") },
      { key: t("Does it hurt?"), text: t("if it's the joint and not the muscle, change the exercise") },
      { key: t("Weeks"), text: t("in a row beat one perfect day") },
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
    muscles: t("Hamstrings (back of the thigh)."),
    cues: [t("Press your hips into the bench so they don't lift."), t("Lift fast and lower slowly, without dropping the weight."), t("Use the full range: from straight legs to fully bent.")],
  },
  {
    match: /gemelo|calf/,
    muscles: t("Calves."),
    cues: [t("Lower until your heels are fully stretched and pause for a second."), t("Rise as high as you can and squeeze at the top."), t("Don't bounce: bouncing does the work for the muscle.")],
  },
  {
    match: /rumano|peso muerto|hip thrust|deadlift/,
    muscles: t("Glutes and hamstrings."),
    cues: [
      t("Push your hips back, as if closing a door with your backside."),
      t("Keep your back straight and the weight close to your legs."),
      t("Lower until you feel a stretch behind your thighs, not down to the floor."),
      t("On the way up, squeeze your glutes without arching your back."),
    ],
  },
  {
    match: /sentadilla|prensa|zancada|bulgara|cuadriceps|hack|squat|leg press|lunge|leg extension/,
    muscles: t("Quads and glutes."),
    cues: [
      t("Keep your whole foot on the floor; push through your heel and midfoot."),
      t("Your knees follow your toes and don't cave in."),
      t("Lower under control as far as you can keep a neutral back."),
      t("On the leg press, don't let your hips lift off the pad at the bottom."),
    ],
  },
  {
    match: /dominada|jalon|pull-?up|chin-?up|pulldown/,
    muscles: t("Lats (wide back) and biceps."),
    cues: [
      t("Start by pulling your shoulders down, away from your ears."),
      t("Drive your elbows down and back, toward your pockets."),
      t("Bring your chest to the bar instead of stretching your neck."),
      t("Lower all the way, under control, until your arms are straight."),
    ],
  },
  {
    match: /remo|\brow/,
    muscles: t("Mid back and lats."),
    cues: [
      t("Keep your back straight and your core tight for the whole set."),
      t("Pull with your elbows, not your hands; bring them toward your hips."),
      t("Squeeze your shoulder blades together and hold for a moment."),
      t("If you have to swing your body, it's too heavy."),
    ],
  },
  {
    match: /face pull|pajaro|reverse (pec|fly)|rear delt/,
    muscles: t("Rear shoulders and upper back."),
    cues: [t("Go light: it's a small muscle."), t("Open your arms out and back without raising your shoulders."), t("Pause for a second with your arms open.")],
  },
  {
    match: /encogimiento|shrug/,
    muscles: t("Traps."),
    cues: [t("Raise your shoulders straight toward your ears, without rolling them."), t("Hold for a second at the top."), t("Keep your arms straight: don't bend your elbows.")],
  },
  {
    match: /plancha|dead bug|plank/,
    muscles: t("Core."),
    cues: [t("Keep your body in a straight line from head to heels."), t("Squeeze your abs and glutes; don't let your hips drop."), t("Breathe normally: don't hold your breath.")],
  },
  {
    match: /lateral/,
    muscles: t("Side shoulders (they give you width)."),
    cues: [
      t("Raise your arms to the sides up to shoulder height, no higher."),
      t("Keep your elbows slightly bent and let them lead."),
      t("No swinging: less weight with good form is better."),
      t("Lower slowly; that part builds muscle too."),
    ],
  },
  {
    match: /militar|hombro|arnold|shoulder press/,
    muscles: t("Front shoulders and triceps."),
    cues: [
      t("Squeeze your abs and glutes so you don't arch your back."),
      t("Lower to chin height or slightly below."),
      t("Press up and slightly back, finishing over your head."),
    ],
  },
  {
    match: /apertura|pec deck|cruce|\bfly|crossover/,
    muscles: t("Chest."),
    cues: [
      t("Keep your elbows slightly bent and fixed, as if hugging a tree."),
      t("Open until you feel your chest stretch, without straining your shoulders."),
      t("Bring your hands together, squeeze your chest and pause for a second."),
    ],
  },
  {
    match: /fondo|\bdip/,
    muscles: t("Lower chest and triceps."),
    cues: [
      t("Lower until your elbows are at about 90°; stop higher if your shoulder hurts."),
      t("Leaning forward works more chest; staying upright, more triceps."),
      t("Keep your shoulders down, away from your ears."),
    ],
  },
  {
    match: /triceps|frances|copa|patada|extension|skull|pushdown|kickback/,
    muscles: t("Triceps."),
    cues: [t("Keep your elbows still: only your forearms move."), t("Straighten your arms fully and squeeze."), t("Come back slowly until you feel the stretch.")],
  },
  {
    match: /press|flexion|push-?up/,
    muscles: t("Chest, front shoulders and triceps."),
    cues: [
      t("Pull your shoulder blades together and press them into the bench before you lower."),
      t("Keep your elbows at about 45° from your body, not straight out."),
      t("Lower under control until you almost touch your chest, then push hard."),
      t("Keep your feet on the floor and your hips on the bench."),
    ],
  },
  {
    match: /curl/,
    muscles: t("Biceps and forearms."),
    cues: [
      t("Keep your elbows still and close to your body."),
      t("Don't swing your back: if you need momentum, lower the weight."),
      t("Lower fully and slowly; the way down counts as much as the way up."),
    ],
  },
  {
    match: /crunch|elevacion|abdominal|rodillas al pecho|leg raise|knee|ab wheel|sit-?up/,
    muscles: t("Abs."),
    cues: [
      t("Think of bringing your ribs to your hips, not of pulling your neck."),
      t("Move under control, without momentum or swinging."),
      t("Breathe out on the way up and squeeze for a second."),
    ],
  },
];

const FALLBACK: ExercisePattern = {
  match: /.^/,
  muscles: "",
  cues: [
    t("Start with a weight you can lift for every rep with good form."),
    t("Control the way down (2–3 seconds) instead of dropping the weight."),
    t("If a joint hurts, switch to an alternative."),
  ],
};

/** Consejos de técnica para un ejercicio según su nombre. Si no se reconoce, consejos generales. */
export function exerciseTips(name: string): { muscles: string | null; cues: string[] } {
  const n = plain(name);
  const found = PATTERNS.find((p) => p.match.test(n)) ?? FALLBACK;
  return { muscles: found.muscles || null, cues: found.cues };
}
