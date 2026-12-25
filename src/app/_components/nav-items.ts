import type { IconName } from "@/shared/ui";

/**
 * Secciones de la app: las usan la barra de abajo (celular) y el menú lateral (compu).
 * Progreso y Ajustes no están acá: se abren con los botones del encabezado de Hoy.
 */
export const NAV_ITEMS: Array<{ href: string; match: string; label: string; icon: IconName; active: string }> = [
  { href: "/hoy", match: "/hoy", label: "Today", icon: "today", active: "text-accent" },
  { href: "/gym", match: "/gym", label: "Gym", icon: "gym", active: "text-gym" },
  { href: "/comida", match: "/comida", label: "Food", icon: "food", active: "text-food" },
  { href: "/idiomas", match: "/idiomas", label: "Languages", icon: "talk", active: "text-accent" },
  { href: "/aprendizaje/temas", match: "/aprendizaje", label: "Learning", icon: "learn", active: "text-learn" },
];
