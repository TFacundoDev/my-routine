/** API pública del módulo de ajustes. Otros módulos solo importan desde acá. */
export { settingsKeys, useSettings, useUpdateSettings } from "./application/use-settings";
export type { Block, BlockKind, BodyProfile, ClassSeason, Goals, Milestone, ScheduleKey, Settings, Theme } from "./domain/settings";
export { CLASS_DAYS, SCHEDULE_LABELS } from "./domain/settings";
export { useBackupReminder, useDownloadBackup } from "./application/use-backup";
export { SettingsScreen, type SettingsSectionDef } from "./ui/SettingsScreen";
export { THEME_STORAGE_KEY, ThemeSync } from "./ui/ThemeSync";
