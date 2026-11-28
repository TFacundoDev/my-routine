import type { Metadata } from "next";
import { NutritionScreen } from "@/modules/nutrition";

export const metadata: Metadata = { title: "Comida" };

export default function NutritionPage() {
  return <NutritionScreen />;
}
