"use client";

import { env } from "@/shared/config/env";
import { cn } from "@/shared/lib/cn";
import { useSyncStatus } from "@/shared/sync";

/** Estado de la sincronización en una línea: sincronizado, pendiente, sin conexión o error. */
export function SyncBadge({ className }: { className?: string }) {
  const status = useSyncStatus();
  if (!env.sync.enabled) return null;
  const { label, tone } =
    status.phase === "syncing"
      ? { label: "Sincronizando…", tone: "bg-accent" }
      : status.phase === "offline"
        ? { label: status.pending > 0 ? `Sin conexión · ${status.pending} sin subir` : "Sin conexión", tone: "bg-warn-ink" }
        : status.phase === "error"
          ? { label: "No se pudo sincronizar", tone: "bg-danger" }
          : status.pending > 0
            ? { label: `${status.pending} sin subir`, tone: "bg-warn-ink" }
            : { label: "Sincronizado", tone: "bg-ok" };
  return (
    <span role="status" className={cn("flex items-center gap-2 text-xs text-muted", className)}>
      <span aria-hidden="true" className={cn("size-2 rounded-full", tone)} />
      {label}
    </span>
  );
}
