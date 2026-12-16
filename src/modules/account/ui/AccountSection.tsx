"use client";

import { useEffect, useState } from "react";
import { env } from "@/shared/config/env";
import { Button, useConfirm, useToast } from "@/shared/ui";
import { useSyncStatus } from "@/shared/sync";
import { countPending, signOut, syncNow } from "../application/sync-session";
import { useSession } from "../application/use-session";
import { SyncBadge } from "./SyncBadge";

const formatTime = (iso: string) => new Date(iso).toLocaleString("es-AR", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" });

/** Sección de Ajustes: con qué cuenta entraste, el estado de la sincronización y cerrar sesión. */
export function AccountSection() {
  if (!env.sync.enabled) return null;
  return <Account />;
}

function Account() {
  const session = useSession();
  const status = useSyncStatus();
  const confirm = useConfirm();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [, force] = useState(0);
  useEffect(() => {
    const id = setInterval(() => force((n) => n + 1), 30_000);
    return () => clearInterval(id);
  }, []);
  if (session.status !== "signedIn") return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 rounded-xl bg-surface-muted px-3 py-2.5">
        <span className="text-sm font-semibold">{session.session.user.email}</span>
        <SyncBadge />
        {status.lastSyncedAt && <span className="text-xs text-muted">Última vez: {formatTime(status.lastSyncedAt)}</span>}
        {status.error && <span className="text-xs text-warn-ink">{status.error}</span>}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Button
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await syncNow();
            setBusy(false);
          }}
        >
          Sincronizar ahora
        </Button>
        <Button
          variant="ghost"
          className="text-danger"
          onClick={async () => {
            const pending = await countPending();
            const ok = await confirm({
              title: "¿Cerrar sesión?",
              message:
                pending > 0
                  ? `Tenés ${pending} cambios sin subir: si cerrás sesión ahora se pierden. Conectate y sincronizá antes.`
                  : "Se borran los datos de este dispositivo. Todo lo sincronizado queda en tu cuenta.",
              confirmLabel: "Cerrar sesión",
              tone: "neutral",
            });
            if (!ok) return;
            await signOut();
            toast.show({ message: "Sesión cerrada" });
          }}
        >
          Cerrar sesión
        </Button>
      </div>
    </div>
  );
}
