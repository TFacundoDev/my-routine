import { blockLook, type BlockKind } from "@/modules/settings";
import type { IconName, Tone } from "@/shared/ui";
import type { PlannedBlock } from "../domain/day";

interface BlockStyle {
  tone: Tone;
  icon?: IconName;
  /** Todo se completa desde Hoy; esto lleva a la sección para configurar o ver más. */
  link?: { href: string; label: string };
}

const LINKS: Partial<Record<BlockKind, BlockStyle["link"]>> = {
  english: { href: "/idiomas", label: "Open Languages" },
  gym: { href: "/gym", label: "Open Gym" },
  meal: { href: "/comida", label: "Open Food" },
  study: { href: "/aprendizaje/temas", label: "Open Learning" },
};

/** Cada bloque se ve del color de su sección, con su ícono. */
export function blockStyle(block: Pick<PlannedBlock, "kind" | "meal">): BlockStyle {
  const link = LINKS[block.kind];
  return { ...blockLook(block), ...(link && { link }) };
}
