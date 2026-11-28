import { SETTINGS_ID, type Block, type Settings } from "./settings";

const block = (id: string, time: string, title: string, kind: Block["kind"], minimal = false): Block => ({
  id,
  time,
  title,
  kind,
  minimal,
});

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
      semester: [
        block("s-breakfast", "7:00", "Desayuno", "meal", true),
        block("s-english", "7:30", "Inglés", "english", true),
        block("s-bootcamp", "8:00", "Bootcamp", "work"),
        block("s-study", "14:30", "Métodos", "study"),
        block("s-snack", "15:45", "Merienda", "meal", true),
        block("s-dad", "16:00", "Ayudar a papá", "work", true),
        block("s-gym", "19:15", "Gym", "gym", true),
        block("s-dinner", "21:00", "Cena y postre", "meal", true),
        block("s-class", "22:00", "Clase grabada", "study"),
      ],
      vacation: [
        block("v-breakfast", "7:00", "Desayuno", "meal", true),
        block("v-english", "7:30", "Inglés", "english", true),
        block("v-project", "8:30", "Proyecto (CVA / Juntada)", "work"),
        block("v-learn", "14:00", "Aprender programación", "study"),
        block("v-snack", "15:30", "Merienda", "meal", true),
        block("v-dad", "16:00", "Ayudar a papá", "work", true),
        block("v-gym", "19:15", "Gym", "gym", true),
        block("v-dinner", "21:00", "Cena y postre", "meal", true),
        block("v-words", "22:00", "Vocabulario", "english"),
      ],
      weekend: [
        block("w-breakfast", "8:00", "Desayuno", "meal", true),
        block("w-english", "9:00", "Inglés", "english", true),
        block("w-run", "10:00", "Correr", "run", true),
        block("w-dinner", "21:00", "Cena y postre", "meal", true),
      ],
    },
    calendar: {
      semesterEndsOn: "2026-12-18",
      milestones: [
        { date: "2026-12-14", label: "Entrega del bootcamp" },
        { date: "2026-12-17", label: "Final de Métodos" },
        { date: "2026-12-18", label: "Expo del bootcamp" },
      ],
    },
    hiddenFoods: [],
    backupReminder: true,
  };
}
