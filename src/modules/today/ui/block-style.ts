import { MEAL_ICONS } from "@/modules/nutrition";
import type { IconName, Tone } from "@/shared/ui";
import type { PlannedBlock } from "../domain/day";

interface BlockStyle {
  tone: Tone;
  icon?: IconName;
  /** Todo se completa desde Hoy; esto lleva a la sección para configurar o ver más. */
  link?: { href: string; label: string };
}

const STYLES: Record<PlannedBlock["kind"], BlockStyle> = {
  english: { tone: "accent", icon: "talk", link: { href: "/idiomas", label: "Open Languages" } },
  gym: { tone: "gym", icon: "gym", link: { href: "/gym", label: "Open Gym" } },
  meal: { tone: "food", icon: "food", link: { href: "/comida", label: "Open Food" } },
  study: { tone: "learn", icon: "learn", link: { href: "/aprendizaje/temas", label: "Open Learning" } },
  run: { tone: "gym", icon: "run" },
  generic: { tone: "neutral" },
};

/** Cada bloque se ve del color de su sección, con su ícono. */
export function blockStyle(block: Pick<PlannedBlock, "kind" | "meal">): BlockStyle {
  const style = STYLES[block.kind];
  return block.meal ? { ...style, icon: MEAL_ICONS[block.meal] } : style;
}
