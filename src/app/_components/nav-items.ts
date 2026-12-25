import type { IconName } from "@/shared/ui";

/** Secciones de la app: las usan la barra de abajo (celular) y el menú lateral (compu). */
export const NAV_ITEMS: Array<{ href: string; match: string; label: string; icon: IconName; active: string }> = [
  { href: "/hoy", match: "/hoy", label: "Hoy", icon: "today", active: "text-accent" },
  { href: "/gym", match: "/gym", label: "Gym", icon: "gym", active: "text-accent" },
  { href: "/comida", match: "/comida", label: "Comida", icon: "food", active: "text-accent" },
  { href: "/idiomas", match: "/idiomas", label: "Idiomas", icon: "talk", active: "text-accent" },
  { href: "/aprendizaje/temas", match: "/aprendizaje", label: "Aprendizaje", icon: "learn", active: "text-accent" },
  { href: "/progreso", match: "/progreso", label: "Progreso", icon: "progress", active: "text-accent" },
];
