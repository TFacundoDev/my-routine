import type { Metadata } from "next";
import { ProgressScreen } from "@/modules/progress";

export const metadata: Metadata = { title: "Progreso" };

export default function ProgressPage() {
  return <ProgressScreen />;
}
