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

/** No hay conexión o el servidor no respondió: se reintenta más tarde sin mostrar un error. */
export class OfflineError extends Error {}

/** La sesión venció o no es válida. */
export class UnauthorizedError extends Error {}

/** Tiempo máximo por pedido. El servidor gratis se duerme y tarda hasta un minuto en despertar. */
const TIMEOUT_MS = 90_000;

export class HttpSyncApi implements SyncApi {
  constructor(
    private readonly baseUrl: string,
    private readonly getToken: () => Promise<string | null>,
  ) {}

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = await this.getToken();
    if (!token) throw new UnauthorizedError("Not signed in");
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl.replace(/\/$/, "")}${path}`, {
        ...init,
        // Sin límite, un pedido colgado (red inestable) dejaba la sincronización frenada hasta reabrir la app.
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { ...init.headers, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
    } catch {
      throw new OfflineError("Offline");
    }
    if (response.status === 401) throw new UnauthorizedError("Session expired");
    if (response.status >= 500 || response.status === 429) throw new OfflineError(`The server answered ${response.status}`);
    if (!response.ok) throw new Error(`Sync failed (${response.status})`);
    return (await response.json()) as T;
  }

  async push(changes: SyncChange[]): Promise<PushResult[]> {
    const body = await this.request<{ results: PushResult[] }>("/sync/push", { method: "POST", body: JSON.stringify({ changes }) });
    return body.results;
  }

  pull(since: number, limit: number): Promise<PullResult> {
    return this.request<PullResult>(`/sync/pull?since=${since}&limit=${limit}`);
  }
}
