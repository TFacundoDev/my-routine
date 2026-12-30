"use client";

import { useRank, type Rank } from "@/shared/access";
import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";
import { RANK_LOOK } from "./rank-look";

/** El rango de una cuenta, con su ícono y su color. */
export function RankBadge({ rank, className }: { rank: Rank; className?: string | undefined }) {
  const { name, icon, className: look } = RANK_LOOK[rank];
  return (
    <span className={cn("flex h-7 flex-none items-center gap-1.5 rounded-full px-3 text-[13px] font-bold", look, className)}>
      <Icon name={icon} size={14} strokeWidth={2.5} />
      {name}
    </span>
  );
}

/** El rango de la cuenta que está usando la app. Hasta que se sabe, nada. */
export function MyRankBadge({ className }: { className?: string }) {
  const rank = useRank();
  return rank && <RankBadge rank={rank} className={className} />;
}
