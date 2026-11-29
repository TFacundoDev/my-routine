import type { StoredRecord } from "../infrastructure/db";

export interface SyncChange {
  type: string;
  record: StoredRecord;
}

export type PushStatus = "applied" | "unchanged" | "stale" | "superseded" | "rejected";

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

export class HttpSyncApi implements SyncApi {
  constructor(
    private readonly baseUrl: string,
    private readonly getToken: () => Promise<string | null>,
  ) {}

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = await this.getToken();
    if (!token) throw new UnauthorizedError("Sin sesión");
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl.replace(/\/$/, "")}${path}`, {
        ...init,
        headers: { ...init.headers, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
    } catch {
      throw new OfflineError("Sin conexión");
    }
    if (response.status === 401) throw new UnauthorizedError("Sesión vencida");
    if (response.status >= 500 || response.status === 429) throw new OfflineError(`El servidor respondió ${response.status}`);
    if (!response.ok) throw new Error(`La sincronización falló (${response.status})`);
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
