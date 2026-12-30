"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";
import { useNavItems } from "./last-section";

/** Barra de secciones abajo, en celular y tablet (cada una ocupa según su nombre). En la compu se usa el menú lateral. */
export function BottomNav() {
  const pathname = usePathname();
  const items = useNavItems();
  return (
    <nav aria-label={t("Sections")} className="fixed inset-x-0 bottom-0 z-20 lg:hidden border-t border-line-soft bg-surface pb-[max(env(safe-area-inset-bottom),12px)]">
      <ul className="mx-auto flex max-w-lg px-1 pt-2 sm:max-w-2xl">
        {items.map((tab) => {
          const active = pathname.startsWith(tab.match);
          return (
            <li key={tab.match} className="flex-auto">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center gap-1 text-[11px] sm:text-xs",
                  active ? cn("font-semibold", tab.active) : "font-medium text-muted",
                )}
              >
                <Icon key={String(active)} name={tab.icon} size={22} className={cn(active && "animate-[bounce-in_320ms_ease-out]")} />
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
