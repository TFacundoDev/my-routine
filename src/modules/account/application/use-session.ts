import { isAuthRetryableFetchError, type AuthError, type Session } from "@supabase/supabase-js";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { t } from "@/shared/i18n";
import { getSupabase, parseStoredSession, readStoredSession, readStoredSessionRaw } from "../infrastructure/supabase-client";

export type SessionState = { status: "loading" } | { status: "signedOut" } | { status: "signedIn"; session: Session };

/**
 * Decide si hay sesión al abrir la app. Si no hay internet y el pase venció, Supabase no puede
 * renovarlo y responde "sin sesión": en ese caso se sigue con la sesión guardada en el dispositivo.
 */
export function resolveSession(session: Session | null, error: AuthError | null, stored: Session | null): SessionState {
  if (session) return { status: "signedIn", session };
  if (error && isAuthRetryableFetchError(error) && stored) return { status: "signedIn", session: stored };
  return { status: "signedOut" };
}

/**
 * La sesión actual. Se guarda en el dispositivo, así que sirve también sin internet:
 * si hay una guardada se entra al instante, y Supabase la confirma o renueva de fondo
 * (sin internet tarda unos 25 s en rendirse; no se hace esperar a nadie por eso).
 */
const noSubscription = () => () => undefined;

export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>({ status: "loading" });
  // La sesión guardada se lee después del primer dibujo (en el servidor no existe): así no hay diferencias al hidratar.
  const storedRaw = useSyncExternalStore(noSubscription, readStoredSessionRaw, () => null);
  const stored = useMemo(() => parseStoredSession(storedRaw), [storedRaw]);
  useEffect(() => {
    const supabase = getSupabase();
    let alive = true;
    void supabase.auth.getSession().then(({ data, error }) => {
      if (alive) setState(resolveSession(data.session, error, readStoredSession()));
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) setState({ status: "signedIn", session });
      // Sin sesión solo cuando se cerró de verdad; si es por falta de internet, se sigue con la guardada.
      else if (event === "SIGNED_OUT") setState({ status: "signedOut" });
    });
    return () => {
      alive = false;
      data.subscription.unsubscribe();
    };
  }, []);
  return state.status === "loading" && stored ? { status: "signedIn", session: stored } : state;
}

/** Traduce los errores de Supabase a algo entendible. */
export function describeAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return t("Wrong email or password.");
  if (m.includes("already registered")) return t("There's already an account with that email. Sign in with your password.");
  if (m.includes("email not confirmed")) return t("You haven't confirmed your email yet. Check your inbox.");
  if (m.includes("password should be")) return t("Your password needs at least 6 characters.");
  if (m.includes("rate limit") || m.includes("security purposes")) return t("Too many attempts. Wait a while and try again.");
  if (m.includes("token has expired") || m.includes("otp") || m.includes("invalid token")) return t("That code isn't valid or has expired. Ask for a new one.");
  if (m.includes("same password") || m.includes("different from the old")) return t("Your new password must be different from the old one.");
  if (m.includes("fetch")) return t("No connection. You need internet to sign in for the first time.");
  return t("That didn't work. Try again.");
}
