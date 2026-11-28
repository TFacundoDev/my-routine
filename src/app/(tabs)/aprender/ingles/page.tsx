import type { Metadata } from "next";
import { EnglishScreen } from "@/modules/english";

export const metadata: Metadata = { title: "Inglés" };

export default function EnglishPage() {
  return <EnglishScreen />;
}
