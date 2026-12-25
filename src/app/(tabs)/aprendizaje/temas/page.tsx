import type { Metadata } from "next";
import { TopicsScreen } from "@/modules/learning";

export const metadata: Metadata = { title: "Topics" };

export default function TemasPage() {
  return <TopicsScreen />;
}
