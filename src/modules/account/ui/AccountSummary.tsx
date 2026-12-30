"use client";

import { useRank } from "@/shared/access";
import { env } from "@/shared/config/env";
import { useSession } from "../application/use-session";
import { RankBadge } from "./RankBadge";

/** Con qué cuenta entraste y su rango, en chico. Sin cuentas encendidas no muestra nada. */
export function AccountSummary({ className }: { className?: string }) {
  if (!env.sync.enabled) return null;
  return <Summary className={className} />;
}

function Summary({ className }: { className?: string | undefined }) {
  const session = useSession();
  const rank = useRank();
  if (session.status !== "signedIn") return null;
  return (
    <div className={className}>
      <div className="flex items-center justify-between gap-2">
        <span className="min-w-0 truncate text-sm text-muted">{session.session.user.email}</span>
        {rank && <RankBadge rank={rank} />}
      </div>
    </div>
  );
}
