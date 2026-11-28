import type { Metadata } from "next";
import { TodayScreen } from "@/modules/today";

export const metadata: Metadata = { title: "Hoy" };

export default function TodayPage() {
  return <TodayScreen />;
}
