"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SyncBadge } from "@/modules/account";
import { env } from "@/shared/config/env";
import { Icon } from "@/shared/ui";

/**
 * Celular: arriba de cada pantalla, el acceso a Ajustes (ahí también está la cuenta) y, en la versión
 * con cuentas, el estado de la sincronización. En la compu esto está en el menú lateral.
 */
export function MobileAccountBar() {
  const pathname = usePathname();
  if (pathname.startsWith("/ajustes")) return null;
  return (
    <div className="-mb-5 flex items-center justify-between gap-3 pt-2 lg:hidden">
      {env.sync.enabled ? <SyncBadge /> : <span />}
      <Link href="/ajustes" className="-mr-2 flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-[13px] font-semibold text-muted">
        <Icon name="settings" size={18} />
        Ajustes
      </Link>
    </div>
  );
}
