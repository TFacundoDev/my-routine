/** API pública del módulo de ajustes. Otros módulos solo importan desde acá. */
export { settingsKeys, useSettings, useUpdateSettings } from "./application/use-settings";
export type { Block, BlockKind, BodyProfile, MealSlot, Goals, Milestone, Settings, Stage, Theme } from "./domain/settings";
export {
  BLOCK_ACTIONS,
  blockKindSchema,
  blocksForDate,
  CLASS_DAYS,
  MEAL_SLOTS,
  mealSlotSchema,
  currentStage,
  isValidEnd,
  padTime,
  resolveEnds,
  stageBlocks,
  unpadTime,
} from "./domain/settings";
export { blockLook, MEAL_ICONS } from "./ui/block-look";
export { MilestoneRow } from "./ui/MilestoneRow";
export { useBackupReminder, useDownloadBackup } from "./application/use-backup";
export { SettingsScreen, type SettingsSectionDef } from "./ui/SettingsScreen";
export { THEME_STORAGE_KEY, ThemeSync } from "./ui/ThemeSync";
/** Secciones de Ajustes que también usa la guía de primer uso. */
export { CalendarSection } from "./ui/sections/CalendarSection";
export { GoalsSection } from "./ui/sections/GoalsSection";
export { ScheduleSection } from "./ui/sections/ScheduleSection";
