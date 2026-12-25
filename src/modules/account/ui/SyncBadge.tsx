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
      ? { label: "Syncing…", tone: "bg-accent" }
      : status.phase === "offline"
        ? {
            // Con internet pero sin respuesta: el servidor gratis se está despertando (tarda ~1 min). Lo anotado ya está guardado.
            label: `${navigator.onLine ? "Waiting for the server" : "Offline"}${status.pending > 0 ? ` · ${status.pending} not synced` : ""}`,
            tone: "bg-warn-ink",
          }
        : status.phase === "error"
          ? { label: "Couldn't sync", tone: "bg-danger" }
          : status.pending > 0
            ? { label: `${status.pending} not synced`, tone: "bg-warn-ink" }
            : { label: "Synced", tone: "bg-ok" };
  return (
    <span role="status" className={cn("flex items-center gap-2 text-xs text-muted", className)}>
      <span aria-hidden="true" className={cn("size-2 rounded-full", tone)} />
      {label}
    </span>
  );
}
