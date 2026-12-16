import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/shared/config/env";

let client: SupabaseClient | null = null;

/** Dónde guarda Supabase la sesión en el dispositivo (el mismo nombre que usa por defecto). */
const storageKey = (supabaseUrl: string) => `sb-${new URL(supabaseUrl).hostname.split(".")[0]}-auth-token`;

/** El texto de la sesión guardada en el dispositivo (null si no hay o si no hay navegador). */
export function readStoredSessionRaw(): string | null {
  const sync = env.sync;
  if (!sync.enabled || typeof localStorage === "undefined") return null;
  return localStorage.getItem(storageKey(sync.supabaseUrl));
}

/**
 * La sesión guardada en el dispositivo, aunque su pase (token) ya haya vencido.
 * Sirve para seguir usando la app sin internet: el pase se renueva al volver la conexión.
 */
export function parseStoredSession(raw: string | null): Session | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { currentSession?: Session } & Partial<Session>;
    const session = (parsed.currentSession ?? parsed) as Partial<Session>;
    return session.user?.id && session.refresh_token ? (session as Session) : null;
  } catch {
    return null;
  }
}

export const readStoredSession = (): Session | null => parseStoredSession(readStoredSessionRaw());

/** Cliente de Supabase, solo para el login (los datos van por la API). */
export function getSupabase(): SupabaseClient {
  if (!env.sync.enabled) throw new Error("Las cuentas están apagadas");
  client ??= createClient(env.sync.supabaseUrl, env.sync.supabaseKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce", storageKey: storageKey(env.sync.supabaseUrl) },
  });
  return client;
}
