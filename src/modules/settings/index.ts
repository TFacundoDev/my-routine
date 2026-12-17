/** API pública del módulo de ajustes. Otros módulos solo importan desde acá. */
export { settingsKeys, useSettings, useUpdateSettings } from "./application/use-settings";
export type { Block, BlockKind, BodyProfile, MealSlot, Goals, Milestone, Settings, Stage, Theme } from "./domain/settings";
export { blocksForDate, CLASS_DAYS, currentStage, isValidEnd, padTime, resolveEnds, stageBlocks, unpadTime } from "./domain/settings";
export { useBackupReminder, useDownloadBackup } from "./application/use-backup";
export { SettingsScreen, type SettingsSectionDef } from "./ui/SettingsScreen";
export { THEME_STORAGE_KEY, ThemeSync } from "./ui/ThemeSync";
/** Secciones de Ajustes que también usa la guía de primer uso. */
export { CalendarSection } from "./ui/sections/CalendarSection";
export { GoalsSection } from "./ui/sections/GoalsSection";
export { ScheduleSection } from "./ui/sections/ScheduleSection";
