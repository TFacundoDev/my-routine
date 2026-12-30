/** API pública del módulo de ajustes. Otros módulos solo importan desde acá. */
export { useSettings, useUpdateSettings } from "./application/use-settings";
export type { Block, BlockKind, BodyProfile, Goals, MealSlot, Milestone, MilestoneKind, Settings } from "./domain/settings";
export { blockKindSchema, blocksForDate, mealSlotSchema, currentStage, isValidEnd, padTime, resolveEnds, stageBlocks, THEME_STORAGE_KEY, unpadTime } from "./domain/settings";
/** Partes de la ventana de un bloque: también las usa Hoy para agregar algo solo por hoy. */
export { ActionPicker } from "./ui/ActionPicker";
export { TimeField } from "./ui/TimeField";
export { blockLook, MEAL_ICONS } from "./ui/block-look";
export { featuredMilestones, upcomingMilestones } from "./domain/milestones";
export { MILESTONE_LOOK } from "./ui/milestone-look";
export { MilestoneRow } from "./ui/MilestoneRow";
export { useBackupReminder, useDownloadBackup } from "./application/use-backup";
export { SettingsScreen, type SettingsSectionDef } from "./ui/SettingsScreen";
export { ThemeSync } from "./ui/ThemeSync";
export { LanguageSync } from "./ui/LanguageSync";
/** Partes de Ajustes que también usa la guía de primer uso. */
export { goalsFor, starterDay, STARTER_BLOCKS, withStarterDay, type StarterPick } from "./domain/starter-day";
export { LanguageChoice } from "./ui/LanguageChoice";
export { GoalsSection } from "./ui/sections/GoalsSection";
