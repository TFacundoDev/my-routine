import { z } from "zod";
import { rankSchema, type Rank } from "@/shared/access";
import { plain } from "@/shared/lib/text";

/** Una cuenta registrada, vista desde el panel. Nunca incluye lo que esa persona anotó. */
export const accountSchema = z.object({
  id: z.string(),
  email: z.string().nullable(),
  rank: rankSchema,
  /** Dueño de la app: su rango no se cambia. */
  owner: z.boolean(),
  createdAt: z.string(),
  lastSeenAt: z.string().nullable(),
});
export type Account = z.infer<typeof accountSchema>;

export const aiUsageSchema = z.object({ audiosToday: z.number(), audiosPerDay: z.number(), savedAudios: z.number() });
export type AiUsage = z.infer<typeof aiUsageSchema>;

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export interface AccountsOverview {
  total: number;
  /** Registradas en los últimos 7 días. */
  fresh: number;
  /** Que abrieron la app en los últimos 7 días. */
  active: number;
  byRank: Record<Rank, number>;
}

export function overview(accounts: Account[], now: Date): AccountsOverview {
  const recent = (iso: string | null) => iso !== null && now.getTime() - Date.parse(iso) < WEEK_MS;
  const withRank = (rank: Rank) => accounts.filter((a) => a.rank === rank).length;
  return {
    total: accounts.length,
    fresh: accounts.filter((a) => recent(a.createdAt)).length,
    active: accounts.filter((a) => recent(a.lastSeenAt)).length,
    byRank: { admin: withRank("admin"), plus: withRank("plus"), basic: withRank("basic") },
  };
}

/** Las cuentas de un rango (o todas) cuyo mail contiene lo buscado: primero las que se usaron hace menos. */
export function filterAccounts(accounts: Account[], rank: Rank | null, query: string): Account[] {
  return accounts
    .filter((a) => (rank === null || a.rank === rank) && plain(a.email ?? "").includes(plain(query)))
    .sort((a, b) => (b.lastSeenAt ?? "").localeCompare(a.lastSeenAt ?? ""));
}
