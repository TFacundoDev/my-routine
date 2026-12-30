"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useRank } from "@/shared/access";
import { env } from "@/shared/config/env";
import { LOCALE, t } from "@/shared/i18n";
import { Button, useConfirm, useToast } from "@/shared/ui";
import { useSyncStatus } from "@/shared/sync";
import { countPending, signOut, syncNow } from "../application/sync-session";
import { useSession } from "../application/use-session";
import { RankBadge } from "./RankBadge";
import { RANK_LOOK } from "./rank-look";
import { SyncBadge } from "./SyncBadge";

const formatTime = (iso: string) => new Date(iso).toLocaleString(LOCALE, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", hour12: false });

/** Sección de Ajustes: con qué cuenta entraste, el estado de la sincronización y cerrar sesión. */
export function AccountSection() {
  if (!env.sync.enabled) return null;
  return <Account />;
}

function Account() {
  const session = useSession();
  const status = useSyncStatus();
  const rank = useRank();
  const confirm = useConfirm();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [, force] = useState(0);
  useEffect(() => {
    const id = setInterval(() => force((n) => n + 1), 30_000);
    return () => clearInterval(id);
  }, []);
  if (session.status !== "signedIn") return null;
  const email = session.session.user.email ?? "";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-4 rounded-3xl bg-surface p-5">
        <span aria-hidden="true" className="flex size-14 flex-none items-center justify-center rounded-full bg-accent font-display text-2xl font-bold text-bg uppercase">
          {email.charAt(0)}
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <span className="truncate text-base font-bold">{email}</span>
          <SyncBadge />
          {status.lastSyncedAt && <span className="text-[13px] text-muted">{t("Last synced: {time}", { time: formatTime(status.lastSyncedAt) })}</span>}
        </div>
      </div>
      {rank && (
        <div className="flex items-center justify-between gap-4 rounded-3xl bg-surface p-5">
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="text-base font-semibold">{t("Your rank")}</span>
            <span className="text-sm text-muted">{RANK_LOOK[rank].includes}</span>
          </span>
          <RankBadge rank={rank} />
        </div>
      )}
      {status.error && <p className="rounded-2xl bg-warn-soft p-3.5 text-sm text-warn-ink">{status.error}</p>}
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="primary"
          size="lg"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await syncNow();
            setBusy(false);
          }}
        >
          {busy ? t("Syncing…") : t("Sync now")}
        </Button>
        <Button
          size="lg"
          onClick={async () => {
            const pending = await countPending();
            const ok = await confirm({
              title: t("Sign out?"),
              message:
                pending > 0
                  ? t("You have {pending} changes that haven't been synced. If you sign out now, you'll lose them. Connect and sync first.", { pending })
                  : t("The data on this device will be deleted. Everything synced stays in your account."),
              confirmLabel: t("Sign out"),
              tone: "neutral",
            });
            if (!ok) return;
            await signOut(queryClient);
            toast.show({ message: t("Signed out") });
          }}
        >
          {t("Sign out")}
        </Button>
      </div>
    </div>
  );
}
