import { useSyncExternalStore } from "react";

export type SyncPhase = "idle" | "syncing" | "offline" | "error";

export interface SyncStatus {
  phase: SyncPhase;
  /** Registros guardados en el dispositivo que todavía no se subieron. */
  pending: number;
  lastSyncedAt: string | null;
  error: string | null;
}

let state: SyncStatus = { phase: "idle", pending: 0, lastSyncedAt: null, error: null };
const listeners = new Set<() => void>();

export function setSyncStatus(patch: Partial<SyncStatus>): void {
  state = { ...state, ...patch };
  for (const l of listeners) l();
}

export function getSyncStatus(): SyncStatus {
  return state;
}

/** Estado de la sincronización para mostrar en pantalla. */
export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getSyncStatus,
    getSyncStatus,
  );
}
