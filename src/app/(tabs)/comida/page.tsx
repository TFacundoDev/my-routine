import type { Metadata } from "next";
import { NutritionScreen } from "@/modules/nutrition";

export const metadata: Metadata = { title: "Food" };

export default function NutritionPage() {
  return <NutritionScreen />;
}
