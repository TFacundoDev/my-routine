import { emptyWeek, inferMealSlot, LEGACY_STAGE_IDS, SETTINGS_ID, type Block, type Settings } from "./settings";

const block = (id: string, time: string, title: string, kind: Block["kind"]): Block => {
  const meal = kind === "meal" ? inferMealSlot(title) : null;
  return meal ? { id, time, title, kind, meal } : { id, time, title, kind };
};

/** Id de la etapa "Libre" que viene de fábrica. */
export const FREE_STAGE_ID = "00000000-0000-4000-8000-000000000005";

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
        id: LEGACY_STAGE_IDS.classes,
        name: "Cursada",
        perDay: false,
        week: emptyWeek(),
        blocks: [
          block("c-breakfast", "7:00", "Desayuno", "meal"),
          block("c-english", "7:30", "Inglés", "english"),
          block("c-class", "8:00", "Facultad", "study"),
          block("c-lunch", "12:30", "Almuerzo", "meal"),
          block("c-study", "14:30", "Estudiar", "study"),
          block("c-snack", "15:45", "Merienda", "meal"),
          block("c-dad", "16:00", "Ayudar a papá", "generic"),
          block("c-gym", "19:15", "Gym", "gym"),
          block("c-dinner", "21:00", "Cena y postre", "meal"),
        ],
      },
      {
        // Etapa comodín: para armar lo que quieras (viaje, finales, un mes especial…).
        id: FREE_STAGE_ID,
        name: "Libre",
        perDay: false,
        week: emptyWeek(),
        blocks: [
          block("l-breakfast", "8:00", "Desayuno", "meal"),
          block("l-lunch", "13:00", "Almuerzo", "meal"),
          block("l-snack", "17:00", "Merienda", "meal"),
          block("l-dinner", "21:00", "Cena", "meal"),
        ],
      },
    ],
    activeStageId: LEGACY_STAGE_IDS.vacation,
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
