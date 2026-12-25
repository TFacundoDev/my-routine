import { emptyWeek, LEGACY_STAGE_IDS, SETTINGS_ID, STAGES_REVISION, type Settings } from "./settings";

/**
 * Configuración de una cuenta nueva: vacía. Sin horario, fechas ni etapas armadas de antemano;
 * la guía de primer uso ayuda a armar todo. Solo quedan metas razonables que se pueden cambiar.
 */
export function defaultSettings(now: Date = new Date()): Settings {
  const iso = now.toISOString();
  return {
    id: SETTINGS_ID,
    createdAt: iso,
    updatedAt: iso,
    deletedAt: null,
    theme: "auto",
    goals: { proteinGrams: 120, englishMinutes: 30, restSeconds: 90, runKm: 2 },
    schedules: { weekend: [] },
    stages: [{ id: LEGACY_STAGE_IDS.vacation, name: "Mi horario", perDay: false, blocks: [], week: emptyWeek() }],
    activeStageId: LEGACY_STAGE_IDS.vacation,
    stagesRevision: STAGES_REVISION,
    calendar: { milestones: [] },
    hiddenFoods: [],
    ownMeals: [],
    // Con cuenta, los datos ya se guardan en la nube: el aviso de respaldo arranca apagado.
    backupReminder: false,
    profile: null,
    onboarding: "pending",
  };
}
