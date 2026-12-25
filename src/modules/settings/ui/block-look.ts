import type { IconName, Tone } from "@/shared/ui";
import type { Block, BlockKind, MealSlot } from "../domain/settings";

/** El ícono de cada comida: del amanecer a la noche. */
export const MEAL_ICONS: Record<MealSlot, IconName> = { breakfast: "sunrise", lunch: "sun", snack: "cup", dinner: "moon", dessert: "dessert" };

/** Cada tipo de bloque tiene el color y el ícono de su sección. Los comunes van en gris y sin ícono. */
export const BLOCK_LOOK: Record<BlockKind, { tone: Tone; icon?: IconName }> = {
  english: { tone: "accent", icon: "talk" },
  gym: { tone: "gym", icon: "gym" },
  meal: { tone: "food", icon: "food" },
  study: { tone: "learn", icon: "learn" },
  run: { tone: "gym", icon: "run" },
  generic: { tone: "neutral" },
};

export function blockLook(block: { kind: BlockKind; meal?: Block["meal"] | null }): { tone: Tone; icon?: IconName } {
  const look = BLOCK_LOOK[block.kind];
  return block.kind === "meal" && block.meal ? { ...look, icon: MEAL_ICONS[block.meal] } : look;
}
