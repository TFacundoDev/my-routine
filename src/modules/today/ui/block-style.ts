import { blockLook, type BlockKind } from "@/modules/settings";
import { t } from "@/shared/i18n";
import type { IconName, Tone } from "@/shared/ui";
import type { PlannedBlock } from "../domain/day";

interface BlockStyle {
  tone: Tone;
  icon?: IconName;
  /** Todo se completa desde Hoy; esto lleva a la sección para configurar o ver más. */
  link?: { href: string; label: string };
}

const LINKS: Partial<Record<BlockKind, BlockStyle["link"]>> = {
  english: { href: "/idiomas", label: t("Open English") },
  gym: { href: "/gym", label: t("Open Gym") },
  meal: { href: "/comida", label: t("Open Food") },
  study: { href: "/aprendizaje/temas", label: t("Open Learning") },
};

/** Cada bloque se ve del color de su sección, con su ícono. */
export function blockStyle(block: Pick<PlannedBlock, "kind" | "meal">): BlockStyle {
  const link = LINKS[block.kind];
  return { ...blockLook(block), ...(link && { link }) };
}
