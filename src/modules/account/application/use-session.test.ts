import { createClient, type Session } from "@supabase/supabase-js";
import { beforeAll, describe, expect, it } from "vitest";
import { resolveSession } from "./use-session";

/** Cliente de Supabase real, sin internet, con una sesión guardada cuyo pase ya venció. */
async function openOffline() {
  const key = "sb-test-auth-token";
  const stored = {
    access_token: "a.b.c",
    refresh_token: "r",
    token_type: "bearer",
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) - 3600,
    user: { id: "11111111-1111-4111-8111-111111111111", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {}, created_at: "2026-01-01" },
  };
  const memory = new Map([[key, JSON.stringify(stored)]]);
  const supabase = createClient("https://test.supabase.co", "clave", {
    auth: {
      storageKey: key,
      storage: { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => void memory.set(k, v), removeItem: (k) => void memory.delete(k) },
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: { fetch: async () => Promise.reject(new TypeError("Failed to fetch")) },
  });
  const { data, error } = await supabase.auth.getSession();
  return { session: data.session, error, stored: stored as unknown as Session, stillSaved: memory.has(key) };
}

describe("sesión sin internet", () => {
  // Sin internet, Supabase reintenta renovar el pase unos 25 s antes de rendirse: se hace una sola vez.
  let r: Awaited<ReturnType<typeof openOffline>>;
  beforeAll(async () => {
    r = await openOffline();
  }, 60_000);

  it("con el pase vencido y sin internet, Supabase no da sesión pero la deja guardada", () => {
    expect(r.session).toBeNull();
    expect(r.stillSaved).toBe(true);
  });

  it("la app sigue con la sesión guardada en ese caso", () => {
    expect(resolveSession(r.session, r.error, r.stored)).toMatchObject({ status: "signedIn" });
  });

  it("sin sesión guardada, o si Supabase dice que la sesión no vale, pide entrar", () => {
    expect(resolveSession(null, r.error, null)).toEqual({ status: "signedOut" });
    expect(resolveSession(null, null, r.stored)).toEqual({ status: "signedOut" });
  });
});
