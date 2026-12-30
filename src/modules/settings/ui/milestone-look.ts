import { t } from "@/shared/i18n";
import type { IconName, Tone } from "@/shared/ui";
import type { MilestoneKind } from "../domain/settings";

/** Cómo se ve cada categoría de fecha, de la que más importa a la que menos. */
export const MILESTONE_LOOK: Record<MilestoneKind, { label: string; plural: string; icon: IconName; tone: Tone }> = {
  exam: { label: t("Exam"), plural: t("Exams"), icon: "learn", tone: "accent" },
  project: { label: t("Project|date"), plural: t("Projects|dates"), icon: "folder", tone: "learn" },
  birthday: { label: t("Birthday"), plural: t("Birthdays"), icon: "gift", tone: "food" },
  other: { label: t("Other|date"), plural: t("Others|dates"), icon: "calendar", tone: "neutral" },
};
