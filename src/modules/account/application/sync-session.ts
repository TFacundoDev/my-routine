import type { QueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { clearRank, rankSchema, restoreRank, setRank } from "@/shared/access";
import { ApiClient, getApiClient, setApiClient } from "@/shared/api";
import { env } from "@/shared/config/env";
import { clearKeptText } from "@/shared/hooks/use-kept-text";
import { getDb } from "@/shared/infrastructure/db";
import { clearLocalData, HttpSyncApi, SyncEngine } from "@/shared/sync";
import { getSupabase } from "../infrastructure/supabase-client";

let engine: SyncEngine | null = null;
let cleanup: (() => void) | null = null;

/** Pregunta el rango de la cuenta. Si no se puede (sin internet), sigue el último que se supo. */
async function refreshRank(client: ApiClient, userId: string): Promise<void> {
  try {
    const { rank } = z.object({ rank: rankSchema }).parse(await client.request<unknown>("/me"));
    // Mientras respondía pudo entrar otra cuenta.
    if (getApiClient() === client) setRank(userId, rank);
  } catch (error) {
    console.warn("[cuenta] no se pudo consultar el rango", error);
  }
}

/**
 * Arranca la sincronización para la cuenta que entró: prepara el dispositivo (primera vez)
 * y después sincroniza al abrir, al volver la conexión, al volver a la app y cada minuto.
 */
export async function startSync(userId: string, queryClient: QueryClient): Promise<void> {
  if (!env.sync.enabled) return;
  stopSync();
  const client = new ApiClient(env.sync.apiUrl, async () => (await getSupabase().auth.getSession()).data.session?.access_token ?? null);
  setApiClient(client);
  restoreRank(userId);
  void refreshRank(client, userId);
  const current = new SyncEngine({ db: getDb(), api: new HttpSyncApi(client), userId, onRemoteChanges: () => void queryClient.invalidateQueries() });
  engine = current;
  // La primera vez se espera a tener los datos de la cuenta antes de mostrar la app,
  // para que no se creen datos de ejemplo encima. Después, se sincroniza de fondo.
  const firstTime = await current.prepare();
  // Mientras se preparaba se cerró la sesión o arrancó otra: esta ya no va.
  if (engine !== current) return;
  if (firstTime) await current.syncNow();
  else void current.syncNow();
  await queryClient.invalidateQueries();
  if (engine !== current) return;

  const sync = () => void engine?.syncNow();
  const onVisible = () => {
    if (document.visibilityState !== "visible") return;
    sync();
    void refreshRank(client, userId);
  };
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
  setApiClient(null);
  engine?.stop();
  engine = null;
}

export function syncNow(): Promise<void> {
  return engine?.syncNow() ?? Promise.resolve();
}

export function countPending(): Promise<number> {
  return engine?.countPending() ?? Promise.resolve(0);
}

/**
 * Cerrar sesión en este dispositivo (en los otros sigue abierta): se borra todo lo guardado acá y
 * lo sincronizado queda en la cuenta. Primero se cierra la sesión, que funciona aunque no haya internet:
 * si se borrara antes y el cierre fallara, la app quedaría abierta y vacía.
 */
export async function signOut(queryClient: QueryClient): Promise<void> {
  stopSync();
  const { error } = await getSupabase().auth.signOut({ scope: "local" });
  if (error) console.warn("[cuenta] la sesión se cerró acá, pero el servidor no lo confirmó", error);
  clearRank();
  clearKeptText();
  await clearLocalData(getDb());
  // También lo que quedó en memoria: si entra otra persona, no tiene que ver estos datos.
  await queryClient.resetQueries();
}
