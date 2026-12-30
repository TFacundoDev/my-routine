import type { Rank } from "@/shared/access";
import { t } from "@/shared/i18n";
import type { IconName } from "@/shared/ui";

/** Cómo se llama, se ve y qué incluye cada rango. Los límites por día los pone la API (DAILY_LIMITS). */
export const RANK_LOOK: Record<Rank, { name: string; icon: IconName; className: string; includes: string }> = {
  admin: { name: t("Admin"), icon: "crown", className: "bg-inverse text-inverse-ink", includes: t("Everything, with no limits, and the admin panel.") },
  plus: { name: t("Plus"), icon: "star", className: "bg-learn text-bg", includes: t("The whole app, with AI: 6 words, 6 sentences and 3 audios a day.") },
  basic: { name: t("Basic"), icon: "user", className: "bg-line-soft text-ink", includes: t("The whole app, except what uses AI.") },
};
