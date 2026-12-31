import { t } from "@/shared/i18n";
import type { IconName, Tone } from "@/shared/ui";

/** Lo que se puede agregar con el "+". */
export type LearningKind = "concept" | "topic" | "category" | "idea";

/** Cómo se muestra cada uno en el "+" de Hoy y en el de Aprendizaje. */
export const LEARNING_KINDS: Record<LearningKind, { value: LearningKind; label: string; icon: IconName; tone: Tone }> = {
  concept: { value: "concept", label: t("Concept"), icon: "tip", tone: "learn" },
  topic: { value: "topic", label: t("Topic"), icon: "learn", tone: "learn" },
  category: { value: "category", label: t("Category"), icon: "folder", tone: "learn" },
  idea: { value: "idea", label: t("Idea"), icon: "edit", tone: "learn" },
};
