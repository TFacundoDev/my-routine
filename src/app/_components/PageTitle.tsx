"use client";

import { usePathname } from "next/navigation";
import { t } from "@/shared/i18n";
import { NAV_ITEMS } from "./nav-items";

const PAGES = [...NAV_ITEMS, { match: "/progreso", label: t("Progress") }, { match: "/ajustes", label: t("Settings") }, { match: "/panel", label: t("Admin panel") }];

/** El título de la pestaña del navegador, en el idioma elegido (el servidor no sabe cuál es). */
export function PageTitle() {
  const pathname = usePathname();
  const label = PAGES.find((page) => pathname.startsWith(page.match))?.label;
  return <title>{label ? `${label} · My Routine` : "My Routine"}</title>;
}
