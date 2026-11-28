"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";
import { NAV_ITEMS } from "./nav-items";

/** Barra de secciones abajo, en celular y tablet. En la compu se usa el menú lateral. */
export function BottomNav() {
  const pathname = usePathname();
  const inSettings = pathname.startsWith("/ajustes");
  return (
    <nav aria-label="Secciones" className="fixed inset-x-0 bottom-0 z-20 lg:hidden border-t border-line-soft bg-surface pb-[max(env(safe-area-inset-bottom),12px)]">
      <ul className="mx-auto grid max-w-lg grid-cols-5 px-1 pt-2 sm:max-w-2xl">
        {NAV_ITEMS.map((tab) => {
          const active = pathname.startsWith(tab.match) || (inSettings && tab.match === "/progreso");
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center gap-1 text-xs",
                  active ? cn("font-semibold", tab.active) : "font-medium text-muted",
                )}
              >
                <Icon name={tab.icon} size={22} />
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
