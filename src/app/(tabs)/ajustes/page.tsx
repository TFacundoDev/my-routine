import type { Metadata } from "next";
import { FoodPreferences } from "@/modules/nutrition";
import { SettingsScreen } from "@/modules/settings";

export const metadata: Metadata = { title: "Ajustes" };

/** La capa app compone: Ajustes muestra secciones que aportan otros módulos. */
export default function SettingsPage() {
  return (
    <SettingsScreen
      extraSections={[
        { id: "foods", title: "Comidas", description: "Lo que comés y lo que no", content: <FoodPreferences /> },
      ]}
    />
  );
}
