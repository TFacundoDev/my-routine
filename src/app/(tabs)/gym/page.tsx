import type { Metadata } from "next";
import { GymScreen } from "@/modules/gym";

export const metadata: Metadata = { title: "Gym" };

export default function GymPage() {
  return <GymScreen />;
}
