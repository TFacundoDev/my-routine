import type { Metadata } from "next";
import { EnglishScreen } from "@/modules/english";

export const metadata: Metadata = { title: "Idiomas" };

export default function LanguagesPage() {
  return <EnglishScreen />;
}
