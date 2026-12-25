/** API pública del módulo de ajustes. Otros módulos solo importan desde acá. */
export { useSettings, useUpdateSettings } from "./application/use-settings";
export type { Block, BlockKind, BodyProfile, MealSlot, Milestone, Settings } from "./domain/settings";
export {
  BLOCK_ACTIONS,
  blockKindSchema,
  blocksForDate,
  MEAL_SLOTS,
  mealSlotSchema,
  currentStage,
  isValidEnd,
  padTime,
  resolveEnds,
  stageBlocks,
  THEME_STORAGE_KEY,
  unpadTime,
} from "./domain/settings";
export { blockLook, MEAL_ICONS } from "./ui/block-look";
export { MilestoneRow } from "./ui/MilestoneRow";
export { useBackupReminder, useDownloadBackup } from "./application/use-backup";
export { SettingsScreen, type SettingsSectionDef } from "./ui/SettingsScreen";
export { ThemeSync } from "./ui/ThemeSync";
/** Secciones de Ajustes que también usa la guía de primer uso. */
export { CalendarSection } from "./ui/sections/CalendarSection";
export { GoalsSection } from "./ui/sections/GoalsSection";
export { ScheduleSection } from "./ui/sections/ScheduleSection";
