import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/shared/config/env";

let client: SupabaseClient | null = null;

/** Cliente de Supabase, solo para el login (los datos van por la API). */
export function getSupabase(): SupabaseClient {
  if (!env.sync.enabled) throw new Error("Las cuentas están apagadas");
  client ??= createClient(env.sync.supabaseUrl, env.sync.supabaseKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce" },
  });
  return client;
}
