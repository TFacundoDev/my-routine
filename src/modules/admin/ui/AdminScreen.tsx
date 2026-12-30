"use client";

import Link from "next/link";
import { useState } from "react";
import { RANK_LOOK, RankBadge } from "@/modules/account";
import { RANKS, useRank, type Rank } from "@/shared/access";
import { useNow } from "@/shared/hooks/use-now";
import { plural, t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Button, Icon, PageHeader, ProgressBar } from "@/shared/ui";
import { useAccounts, useAiUsage } from "../application/use-admin";
import { filterAccounts, overview, type Account } from "../domain/accounts";
import { AccountRow } from "./AccountRow";
import { RankSheet } from "./RankSheet";

/** El panel del dueño: cuántas cuentas hay, cuáles se usan, cuánta IA se gastó y el rango de cada una. */
export function AdminScreen() {
  const rank = useRank();
  return (
    <div className="flex flex-col gap-4 pb-32 lg:pb-12">
      <PageHeader title={t("Admin panel")} back={{ href: "/hoy", label: t("Today") }} />
      {rank === "admin" ? (
        <Panel />
      ) : (
        <section className="flex flex-col items-start gap-3 rounded-3xl bg-surface p-6">
          <p className="font-display text-xl font-bold">{t("This page is only for admins.")}</p>
          <Link href="/hoy" className="flex min-h-11 items-center font-semibold text-accent">
            {t("Go to Today")}
          </Link>
        </section>
      )}
    </div>
  );
}

function Panel() {
  const now = useNow();
  const { data: accounts, isError, isFetching, refetch } = useAccounts();
  const { data: usage } = useAiUsage();
  const [rank, setRank] = useState<Rank | null>(null);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Account | null>(null);

  if (!accounts)
    return isError && !isFetching ? (
      <section className="flex flex-col items-start gap-3 rounded-3xl bg-surface p-6">
        <p className="text-base">{t("The accounts couldn't be loaded. The server may be waking up.")}</p>
        <Button onClick={() => void refetch()}>{t("Try again")}</Button>
      </section>
    ) : (
      <div role="status" aria-label={t("Loading…")} className="flex flex-col gap-3">
        {["h-28", "h-28", "h-64"].map((height, i) => (
          <span key={i} className={cn("animate-pulse rounded-3xl bg-surface", height)} />
        ))}
      </div>
    );

  const totals = overview(accounts, now);
  const shown = filterAccounts(accounts, rank, query);
  return (
    <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start lg:gap-8">
      <section aria-label={t("Overview")} className="flex flex-col gap-3">
        <div className="flex items-end justify-between gap-4 rounded-3xl bg-inverse p-5 text-inverse-ink">
          <span className="flex flex-col">
            <span className="font-display text-6xl leading-none font-bold tabular-nums">{totals.total}</span>
            <span className="mt-2 text-base font-semibold">{totals.total === 1 ? t("account") : t("accounts")}</span>
          </span>
          <Icon name="users" size={40} className="flex-none opacity-60" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Figure value={totals.active} label={t("active this week")} />
          <Figure value={totals.fresh} label={t("new this week")} />
        </div>
        {usage && (
          <div className="flex flex-col gap-2 rounded-3xl bg-surface p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-base font-semibold">{t("AI voice today")}</h2>
              <span className="font-display text-xl font-bold tabular-nums">
                {usage.audiosToday}/{usage.audiosPerDay}
              </span>
            </div>
            <ProgressBar value={Math.min(usage.audiosToday, usage.audiosPerDay)} max={usage.audiosPerDay} tone="accent" label={t("AI voice today")} />
            <p className="text-sm text-muted">{plural(usage.savedAudios, "{count} audio saved for everyone", "{count} audios saved for everyone")}</p>
          </div>
        )}
      </section>

      <section aria-label={t("Accounts")} className="flex min-w-0 flex-col gap-3">
        <label className="relative block">
          <span className="sr-only">{t("Search by email")}</span>
          <Icon name="search" size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Search by email")}
            className="h-12 w-full rounded-xl bg-surface pr-3 pl-10.5 text-base text-ink placeholder:text-muted"
          />
        </label>
        <div role="group" aria-label={t("Filter by rank")} className="flex gap-1.5 sm:gap-2">
          <Filter active={rank === null} onClick={() => setRank(null)} label={t("All|accounts")} count={totals.total} />
          {RANKS.map((option) => (
            <Filter key={option} active={rank === option} onClick={() => setRank(option)} label={RANK_LOOK[option].name} count={totals.byRank[option]} />
          ))}
        </div>
        {shown.length === 0 ? (
          <p className="px-1 py-3 text-sm text-muted">{t("No accounts here.")}</p>
        ) : (
          <ul aria-label={t("Accounts")} className="flex flex-col divide-y divide-line-soft rounded-3xl bg-surface px-4">
            {shown.map((account) => (
              <AccountRow key={account.id} account={account} now={now} badge={<RankBadge rank={account.rank} />} onOpen={() => setEditing(account)} />
            ))}
          </ul>
        )}
      </section>

      <RankSheet account={editing} onClose={() => setEditing(null)} />
    </div>
  );
}

function Figure({ value, label }: { value: number; label: string }) {
  return (
    <p className="flex flex-col rounded-3xl bg-surface p-5">
      <span className="font-display text-3xl font-bold tabular-nums">{value}</span>
      <span className="text-sm text-muted">{label}</span>
    </p>
  );
}

function Filter({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count: number }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2 text-sm sm:flex-none sm:gap-2 sm:px-4 sm:text-[15px] font-semibold transition-colors",
        active ? "bg-inverse text-inverse-ink" : "bg-surface text-ink",
      )}
    >
      {label}
      <span className="tabular-nums opacity-70">{count}</span>
    </button>
  );
}
