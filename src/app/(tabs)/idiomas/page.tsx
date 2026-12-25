import type { Metadata } from "next";
import { EnglishScreen } from "@/modules/english";

export const metadata: Metadata = { title: "Languages" };

export default function LanguagesPage() {
  return <EnglishScreen />;
}
