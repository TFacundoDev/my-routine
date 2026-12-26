/** API pública del módulo de ajustes. Otros módulos solo importan desde acá. */
export { useSettings, useUpdateSettings } from "./application/use-settings";
export type { Block, BlockKind, BodyProfile, Goals, MealSlot, Milestone, Settings } from "./domain/settings";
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
export { LanguageSync } from "./ui/LanguageSync";
/** Partes de Ajustes que también usa la guía de primer uso. */
export { goalsFor, starterDay, STARTER_BLOCKS, withStarterDay, type StarterPick } from "./domain/starter-day";
export { LanguageChoice } from "./ui/LanguageChoice";
export { GoalsSection } from "./ui/sections/GoalsSection";
