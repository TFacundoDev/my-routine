import type { ApiClient } from "../api";
import type { StoredRecord } from "../infrastructure/db";

export interface SyncChange {
  type: string;
  record: StoredRecord;
}

type PushStatus = "applied" | "unchanged" | "stale" | "superseded" | "rejected";

export interface PushResult {
  type: string;
  id: string | null;
  status: PushStatus;
  errors?: string[];
}

export interface PullResult {
  changes: Array<SyncChange & { serverVersion: number }>;
  cursor: number;
  hasMore: boolean;
}

/** Lo que el motor necesita del servidor (contrato de la API, ver openapi.json de my-routine-api). */
export interface SyncApi {
  push(changes: SyncChange[]): Promise<PushResult[]>;
  pull(since: number, limit: number): Promise<PullResult>;
}

export class HttpSyncApi implements SyncApi {
  constructor(private readonly api: ApiClient) {}

  async push(changes: SyncChange[]): Promise<PushResult[]> {
    const body = await this.api.request<{ results: PushResult[] }>("/sync/push", { method: "POST", body: JSON.stringify({ changes }) });
    return body.results;
  }

  pull(since: number, limit: number): Promise<PullResult> {
    return this.api.request<PullResult>(`/sync/pull?since=${since}&limit=${limit}`);
  }
}
