"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SyncBadge } from "@/modules/account";
import { env } from "@/shared/config/env";
import { Icon } from "@/shared/ui";

/**
 * Celular, versión con cuentas: arriba de cada pantalla, el estado de la sincronización
 * y un acceso a la cuenta (sesión y cerrar sesión). En la compu esto está en el menú lateral.
 */
export function MobileAccountBar() {
  const pathname = usePathname();
  if (!env.sync.enabled || pathname.startsWith("/ajustes")) return null;
  return (
    <div className="flex items-center justify-between gap-3 pt-3 lg:hidden">
      <SyncBadge />
      <Link href="/ajustes#account" className="flex min-h-9 items-center gap-1 rounded-lg px-2 text-[13px] font-semibold text-accent">
        Cuenta
        <Icon name="chevronRight" size={16} />
      </Link>
    </div>
  );
}
