import { z } from "zod";
import type { Rank } from "@/shared/access";
import { getApiClient, OfflineError } from "@/shared/api";
import { accountSchema, aiUsageSchema, type Account, type AiUsage } from "../domain/accounts";

function api() {
  const client = getApiClient();
  if (!client) throw new OfflineError("No account");
  return client;
}

export async function fetchAccounts(): Promise<Account[]> {
  return z.object({ accounts: z.array(accountSchema) }).parse(await api().request<unknown>("/admin/accounts")).accounts;
}

export async function fetchAiUsage(): Promise<AiUsage> {
  return aiUsageSchema.parse(await api().request<unknown>("/admin/ai-usage"));
}

export async function saveRank(id: string, rank: Rank): Promise<void> {
  await api().request<unknown>(`/admin/accounts/${encodeURIComponent(id)}/rank`, { method: "PUT", body: JSON.stringify({ rank }) });
}
