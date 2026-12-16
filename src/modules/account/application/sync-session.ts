import type { QueryClient } from "@tanstack/react-query";
import { env } from "@/shared/config/env";
import { getDb } from "@/shared/infrastructure/db";
import { clearLocalData, HttpSyncApi, SyncEngine } from "@/shared/sync";
import { getSupabase } from "../infrastructure/supabase-client";

let engine: SyncEngine | null = null;
let cleanup: (() => void) | null = null;

/**
 * Arranca la sincronización para la cuenta que entró: prepara el dispositivo (primera vez)
 * y después sincroniza al abrir, al volver la conexión, al volver a la app y cada minuto.
 */
export async function startSync(userId: string, queryClient: QueryClient): Promise<void> {
  if (!env.sync.enabled) return;
  stopSync();
  const api = new HttpSyncApi(env.sync.apiUrl, async () => (await getSupabase().auth.getSession()).data.session?.access_token ?? null);
  engine = new SyncEngine({ db: getDb(), api, userId, onRemoteChanges: () => void queryClient.invalidateQueries() });
  const firstTime = await engine.prepare();
  // La primera vez se espera a tener los datos de la cuenta antes de mostrar la app,
  // para que no se creen datos de ejemplo encima. Después, se sincroniza de fondo.
  if (firstTime) await engine.syncNow();
  else void engine.syncNow();
  await queryClient.invalidateQueries();

  const sync = () => void engine?.syncNow();
  const onVisible = () => document.visibilityState === "visible" && sync();
  window.addEventListener("online", sync);
  document.addEventListener("visibilitychange", onVisible);
  const interval = setInterval(sync, 60_000);
  cleanup = () => {
    window.removeEventListener("online", sync);
    document.removeEventListener("visibilitychange", onVisible);
    clearInterval(interval);
  };
}

export function stopSync(): void {
  cleanup?.();
  cleanup = null;
  engine?.stop();
  engine = null;
}

export function syncNow(): Promise<void> {
  return engine?.syncNow() ?? Promise.resolve();
}

export function countPending(): Promise<number> {
  return engine?.countPending() ?? Promise.resolve(0);
}

/** Cerrar sesión: se borra todo lo del dispositivo. Lo sincronizado queda en la cuenta. */
export async function signOut(): Promise<void> {
  stopSync();
  await clearLocalData(getDb());
  await getSupabase().auth.signOut();
}
