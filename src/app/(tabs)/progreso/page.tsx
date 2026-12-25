import type { Metadata } from "next";
import { ProgressScreen } from "@/modules/progress";

export const metadata: Metadata = { title: "Progress" };

export default function ProgressPage() {
  return <ProgressScreen />;
}
