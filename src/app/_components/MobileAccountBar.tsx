"use client";

import { usePathname } from "next/navigation";
import { SyncBadge } from "@/modules/account";
import { env } from "@/shared/config/env";

/**
 * Celular: arriba de cada pantalla, el estado de la sincronización (solo en la versión con cuentas).
 * En la compu está en el menú lateral.
 */
export function MobileAccountBar() {
  const pathname = usePathname();
  if (!env.sync.enabled || pathname.startsWith("/ajustes")) return null;
  return (
    <div className="-mb-3 pt-4 lg:hidden">
      <SyncBadge />
    </div>
  );
}
