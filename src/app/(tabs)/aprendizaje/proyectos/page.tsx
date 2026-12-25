import type { Metadata } from "next";
import { ProjectsScreen } from "@/modules/learning";

export const metadata: Metadata = { title: "Projects" };

export default function ProyectosPage() {
  return <ProjectsScreen />;
}
