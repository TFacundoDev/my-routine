"use client";

import Link from "next/link";
import { SyncBadge } from "@/modules/account";
import { usePathname } from "next/navigation";
import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";
import { NAV_ITEMS } from "./nav-items";

/** Menú fijo a la izquierda, solo en pantallas grandes (compu). */
export function SideNav() {
  const pathname = usePathname();
  const inSettings = pathname.startsWith("/ajustes");
  const linkClass = (active: boolean, activeColor: string) =>
    cn(
      "flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px]",
      active ? cn("bg-bg font-semibold", activeColor) : "font-medium text-muted hover:bg-bg hover:text-ink",
    );

  return (
    <nav aria-label="Secciones" className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col gap-6 border-r border-line-soft bg-surface px-4 py-6 lg:flex">
      <Link href="/hoy" className="flex items-center gap-2.5 px-2">
        {/* eslint-disable-next-line @next/next/no-img-element -- ícono chico y estático */}
        <img src="/icons/icon.svg" alt="" width={32} height={32} className="rounded-lg" />
        <span className="font-display text-lg font-bold">Mi Rutina</span>
      </Link>
      <ul className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const active = pathname.startsWith(item.match);
          return (
            <li key={item.href}>
              <Link href={item.href} aria-current={active ? "page" : undefined} className={linkClass(active, item.active)}>
                <Icon name={item.icon} size={20} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
      <SyncBadge className="mt-auto px-3 pb-2" />
      <Link href="/ajustes" aria-current={inSettings ? "page" : undefined} className={cn("[nav>span+&]:mt-0 mt-auto", linkClass(inSettings, "text-ink"))}>
        <Icon name="settings" size={20} />
        Ajustes
      </Link>
    </nav>
  );
}
