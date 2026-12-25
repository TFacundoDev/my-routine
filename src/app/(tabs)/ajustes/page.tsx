import type { Metadata } from "next";
import { AccountSection } from "@/modules/account";
import { EnglishSettings } from "@/modules/english";
import { FoodPreferences } from "@/modules/nutrition";
import { SettingsScreen, type SettingsSectionDef } from "@/modules/settings";
import { env } from "@/shared/config/env";

export const metadata: Metadata = { title: "Settings" };

/** La capa app compone: Ajustes muestra secciones que aportan otros módulos. */
const SECTIONS: SettingsSectionDef[] = [
  { id: "english", title: "Languages", icon: "talk", tone: "accent", content: <EnglishSettings /> },
  { id: "foods", title: "Food", icon: "food", tone: "food", content: <FoodPreferences /> },
];
if (env.sync.enabled) SECTIONS.push({ id: "account", title: "Account", icon: "user", tone: "neutral", content: <AccountSection /> });

export default function SettingsPage() {
  return <SettingsScreen extraSections={SECTIONS} />;
}
