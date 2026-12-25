import type { Metadata } from "next";
import { ProjectsScreen } from "@/modules/learning";

export const metadata: Metadata = { title: "Proyectos" };

export default function ProyectosPage() {
  return <ProjectsScreen />;
}
