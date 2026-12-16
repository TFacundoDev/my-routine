import { emptyWeek, inferMealSlot, LEGACY_STAGE_IDS, SETTINGS_ID, type Block, type Settings } from "./settings";

const block = (id: string, time: string, title: string, kind: Block["kind"]): Block => {
  const meal = kind === "meal" ? inferMealSlot(title) : null;
  return meal ? { id, time, title, kind, meal } : { id, time, title, kind };
};

export function defaultSettings(now: Date = new Date()): Settings {
  const iso = now.toISOString();
  return {
    id: SETTINGS_ID,
    createdAt: iso,
    updatedAt: iso,
    deletedAt: null,
    theme: "auto",
    goals: { proteinGrams: 140, englishMinutes: 60, restSeconds: 90, runKm: 2 },
    schedules: {
      weekend: [
        block("w-breakfast", "8:00", "Desayuno", "meal"),
        block("w-english", "9:00", "Inglés", "english"),
        block("w-run", "10:00", "Correr", "run"),
        block("w-lunch", "13:00", "Almuerzo", "meal"),
        block("w-dinner", "21:00", "Cena y postre", "meal"),
      ],
    },
    stages: [
      {
        id: LEGACY_STAGE_IDS.vacation,
        name: "Vacaciones",
        perDay: false,
        blocks: [
          block("v-breakfast", "7:00", "Desayuno", "meal"),
          block("v-english", "7:30", "Inglés", "english"),
          block("v-project", "8:30", "Proyecto (CVA / Juntada)", "generic"),
          block("v-lunch", "12:30", "Almuerzo", "meal"),
          block("v-learn", "14:00", "Aprender programación", "study"),
          block("v-snack", "15:30", "Merienda", "meal"),
          block("v-dad", "16:00", "Ayudar a papá", "generic"),
          block("v-gym", "19:15", "Gym", "gym"),
          block("v-dinner", "21:00", "Cena y postre", "meal"),
          block("v-words", "22:00", "Vocabulario", "english"),
        ],
        week: emptyWeek(),
      },
      {
        id: LEGACY_STAGE_IDS.semester,
        name: "Fin de año",
        perDay: false,
        week: emptyWeek(),
        blocks: [
          block("s-breakfast", "7:00", "Desayuno", "meal"),
          block("s-english", "7:30", "Inglés", "english"),
          block("s-bootcamp", "8:00", "Bootcamp", "generic"),
          block("s-lunch", "12:30", "Almuerzo", "meal"),
          block("s-study", "14:30", "Métodos", "study"),
          block("s-snack", "15:45", "Merienda", "meal"),
          block("s-dad", "16:00", "Ayudar a papá", "generic"),
          block("s-gym", "19:15", "Gym", "gym"),
          block("s-dinner", "21:00", "Cena y postre", "meal"),
          block("s-class", "22:00", "Clase grabada", "study"),
        ],
      },
    ],
    activeStageId: LEGACY_STAGE_IDS.semester,
    calendar: {
      milestones: [
        { date: "2026-12-14", label: "Entrega del bootcamp" },
        { date: "2026-12-17", label: "Final de Métodos" },
        { date: "2026-12-18", label: "Expo del bootcamp" },
      ],
    },
    hiddenFoods: [],
    backupReminder: true,
    profile: null,
  };
}
