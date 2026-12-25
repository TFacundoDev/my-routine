import type { Metadata } from "next";
import { TopicsScreen } from "@/modules/learning";

export const metadata: Metadata = { title: "Temas" };

export default function TemasPage() {
  return <TopicsScreen />;
}
