import type { ReactNode } from "react";
import { plural, t } from "@/shared/i18n";
import { dayOf, daysBetween, formatDayShort, todayKey } from "@/shared/lib/dates";
import type { Account } from "../domain/accounts";

interface AccountRowProps {
  account: Account;
  now: Date;
  badge: ReactNode;
  onOpen: () => void;
}

/** Una cuenta: su mail, cuándo se usó y su rango. Tocarla abre la ventana para cambiarlo. */
export function AccountRow({ account, now, badge, onOpen }: AccountRowProps) {
  const name = account.email ?? t("No email");
  return (
    <li>
      <button type="button" aria-haspopup="dialog" onClick={onOpen} className="flex min-h-18 w-full cursor-pointer items-center gap-3 py-3 text-left">
        <span aria-hidden="true" className="flex size-11 flex-none items-center justify-center rounded-full bg-bg font-display text-lg font-bold uppercase">
          {name.charAt(0)}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[15px] font-semibold">{name}</span>
          <span className="truncate text-[13px] text-muted">{describeLastSeen(account.lastSeenAt, now)}</span>
        </span>
        {badge}
      </button>
    </li>
  );
}

/** "Active today", "Active 3 days ago". */
export function describeLastSeen(lastSeenAt: string | null, now: Date): string {
  if (lastSeenAt === null) return t("Hasn't signed in yet");
  const days = daysBetween(dayOf(lastSeenAt), todayKey(now));
  if (days <= 0) return t("Active today");
  if (days === 1) return t("Active yesterday");
  if (days <= 30) return plural(days, "Active {count} day ago", "Active {count} days ago");
  return t("Last active {day}", { day: formatDayShort(dayOf(lastSeenAt)) });
}
