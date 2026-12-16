import type { Metadata } from "next";
import { AccountSection } from "@/modules/account";
import { EnglishSettings } from "@/modules/english";
import { LearningSettings } from "@/modules/learning";
import { FoodPreferences } from "@/modules/nutrition";
import { SettingsScreen } from "@/modules/settings";
import { env } from "@/shared/config/env";

export const metadata: Metadata = { title: "Ajustes" };

/** La capa app compone: Ajustes muestra secciones que aportan otros módulos. */
export default function SettingsPage() {
  return (
    <SettingsScreen
      extraSections={[
        ...(env.sync.enabled ? [{ id: "account", title: "Cuenta", description: "Sincronización y sesión", content: <AccountSection /> }] : []),
        { id: "learning", title: "Aprendizaje", description: "Temas, conceptos y proyectos", content: <LearningSettings /> },
        { id: "english", title: "Inglés", description: "Actividades de práctica y palabras", content: <EnglishSettings /> },
        { id: "foods", title: "Comidas", description: "Lo que comés y lo que no", content: <FoodPreferences /> },
      ]}
    />
  );
}
