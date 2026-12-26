"use client";

import { AccountSection } from "@/modules/account";
import { EnglishSettings } from "@/modules/english";
import { FoodPreferences } from "@/modules/nutrition";
import { SettingsScreen, type SettingsSectionDef } from "@/modules/settings";
import { env } from "@/shared/config/env";
import { t } from "@/shared/i18n";
import { GuideSection } from "./GuideSection";
import { WhatsNewSection } from "./WhatsNewSection";

/** La capa app compone: Ajustes muestra secciones que aportan otros módulos. */
const SECTIONS: SettingsSectionDef[] = [
  { id: "english", title: t("English"), icon: "talk", tone: "accent", content: <EnglishSettings /> },
  { id: "foods", title: t("Food"), icon: "food", tone: "food", content: <FoodPreferences /> },
];
if (env.sync.enabled) SECTIONS.push({ id: "account", title: t("Account"), icon: "user", tone: "neutral", content: <AccountSection /> });

/** Lo que se consulta de vez en cuando va al final. */
const HELP: SettingsSectionDef[] = [
  { id: "guide", title: t("Guide"), icon: "tip", tone: "accent", content: <GuideSection /> },
  { id: "news", title: t("What's new"), icon: "star", tone: "ok", content: <WhatsNewSection /> },
];

export function AppSettings() {
  return <SettingsScreen extraSections={SECTIONS} lastSections={HELP} />;
}
