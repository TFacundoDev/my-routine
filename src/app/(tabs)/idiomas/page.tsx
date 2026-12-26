import type { Metadata } from "next";
import { EnglishScreen } from "@/modules/english";

export const metadata: Metadata = { title: "English" };

export default function LanguagesPage() {
  return <EnglishScreen />;
}
