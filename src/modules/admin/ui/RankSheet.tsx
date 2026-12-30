"use client";

import { RANK_LOOK } from "@/modules/account";
import { RANKS, type Rank } from "@/shared/access";
import { useNow } from "@/shared/hooks/use-now";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { dayOf, formatDayShort } from "@/shared/lib/dates";
import { Icon, Sheet, useConfirm, useToast } from "@/shared/ui";
import { useChangeRank } from "../application/use-admin";
import type { Account } from "../domain/accounts";
import { describeLastSeen } from "./AccountRow";

/** Una cuenta abierta: cuándo se registró, cuándo se usó y qué rango tiene. */
export function RankSheet({ account, onClose }: { account: Account | null; onClose: () => void }) {
  return (
    <Sheet open={account !== null} onClose={onClose} title={account?.email ?? t("No email")} focusField={false}>
      {account && <RankOptions key={account.id} account={account} onClose={onClose} />}
    </Sheet>
  );
}

function RankOptions({ account, onClose }: { account: Account; onClose: () => void }) {
  const now = useNow();
  const change = useChangeRank();
  const confirm = useConfirm();
  const toast = useToast();

  const pick = async (rank: Rank) => {
    if (rank === account.rank) return onClose();
    const name = account.email ?? t("No email");
    // Un admin puede ver todas las cuentas y cambiarlas: se pregunta antes.
    if (
      rank === "admin" &&
      !(await confirm({
        title: t("Make {name} an admin?", { name }),
        message: t("They'll see every account and be able to change its rank."),
        confirmLabel: t("Make admin"),
        tone: "neutral",
      }))
    )
      return;
    onClose();
    change.mutate(
      { id: account.id, rank },
      {
        onSuccess: () => toast.show({ message: t("{name} is now {rank}", { name, rank: RANK_LOOK[rank].name }) }),
        onError: () => toast.show({ message: t("The rank couldn't be changed. Try again.") }),
      },
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-[15px] text-muted">
        {describeLastSeen(account.lastSeenAt, now)}. {t("Account created: {day}", { day: formatDayShort(dayOf(account.createdAt)) })}.
      </p>
      {account.owner ? (
        <p className="rounded-2xl bg-bg p-4 text-[15px]">{t("This is the owner of the app. Its rank can't be changed.")}</p>
      ) : (
        <div role="group" aria-label={t("Rank")} className="flex flex-col gap-2">
          {RANKS.map((rank) => {
            const { name, icon, includes, className } = RANK_LOOK[rank];
            const active = rank === account.rank;
            return (
              <button
                key={rank}
                type="button"
                aria-pressed={active}
                onClick={() => void pick(rank)}
                className={cn(
                  "flex min-h-18 cursor-pointer items-center gap-3 rounded-2xl border-2 bg-bg p-3 text-left transition-transform active:scale-[0.98]",
                  active ? "border-ink" : "border-transparent",
                )}
              >
                <span className={cn("flex size-11 flex-none items-center justify-center rounded-xl", className)}>
                  <Icon name={icon} size={22} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-base font-semibold">{name}</span>
                  <span className="text-sm text-muted">{includes}</span>
                </span>
                {active && <Icon name="check" size={20} strokeWidth={3} className="flex-none" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
