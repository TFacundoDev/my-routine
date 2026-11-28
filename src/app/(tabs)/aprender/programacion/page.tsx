import type { Metadata } from "next";
import { LearningScreen } from "@/modules/learning";

export const metadata: Metadata = { title: "Programación" };

export default function LearningPage() {
  return <LearningScreen />;
}
