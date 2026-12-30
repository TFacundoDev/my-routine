"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Rank } from "@/shared/access";
import { fetchAccounts, fetchAiUsage, saveRank } from "../data/admin-api";
import type { Account } from "../domain/accounts";

const keys = { accounts: ["admin", "accounts"] as const, usage: ["admin", "usage"] as const };
// quiet: si falla, lo cuenta el panel; no es un problema con los datos guardados.
const meta = { quiet: true };

export const useAccounts = () => useQuery({ queryKey: keys.accounts, queryFn: fetchAccounts, retry: 0, staleTime: 0, meta });
export const useAiUsage = () => useQuery({ queryKey: keys.usage, queryFn: fetchAiUsage, retry: 0, staleTime: 0, meta });

/** Se ve al instante; si la API lo rechaza, vuelve el de antes. */
export function useChangeRank() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, rank }: { id: string; rank: Rank }) => saveRank(id, rank),
    onMutate: ({ id, rank }) => client.setQueryData<Account[]>(keys.accounts, (old) => old?.map((a) => (a.id === id ? { ...a, rank } : a))),
    onSettled: () => client.invalidateQueries({ queryKey: keys.accounts }),
    meta,
  });
}
