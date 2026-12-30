import { useSyncExternalStore } from "react";
import { z } from "zod";

/**
 * El rango de la cuenta: qué puede usar. Acá solo decide qué se muestra; quien lo hace cumplir es la API.
 * admin: todo, y administra. plus: también lo que usa IA. basic: todo menos la IA (una cuenta nueva).
 */
export const rankSchema = z.enum(["admin", "plus", "basic"]);
export type Rank = z.infer<typeof rankSchema>;
export const RANKS = rankSchema.options;

const KEY = "my-routine:rank";
const storedSchema = z.object({ userId: z.string(), rank: rankSchema });

let current: Rank | null = null;
const listeners = new Set<() => void>();

function update(rank: Rank | null) {
  if (rank === current) return;
  current = rank;
  listeners.forEach((listener) => listener());
}

/** Al entrar: el último rango que se supo de esta cuenta, así también sirve sin internet. */
export function restoreRank(userId: string): void {
  try {
    const stored = storedSchema.safeParse(JSON.parse(localStorage.getItem(KEY) ?? "null"));
    update(stored.success && stored.data.userId === userId ? stored.data.rank : null);
  } catch {
    update(null);
  }
}

export function setRank(userId: string, rank: Rank): void {
  localStorage.setItem(KEY, JSON.stringify({ userId, rank }));
  update(rank);
}

export function clearRank(): void {
  localStorage.removeItem(KEY);
  update(null);
}

/** null: sin cuenta, o todavía no se sabe. */
export const getRank = (): Rank | null => current;

/** Mientras no se sabe el rango se ofrece: si no corresponde, la API lo rechaza. */
export const includesAi = (rank: Rank | null): boolean => rank !== "basic";

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function useRank(): Rank | null {
  return useSyncExternalStore(subscribe, getRank, () => null);
}
