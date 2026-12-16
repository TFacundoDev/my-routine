import { isAuthRetryableFetchError, type AuthError, type Session } from "@supabase/supabase-js";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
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
  if (m.includes("invalid login credentials")) return "Mail o contraseña incorrectos.";
  if (m.includes("already registered")) return "Ya hay una cuenta con ese mail. Entrá con tu contraseña.";
  if (m.includes("email not confirmed")) return "Todavía no confirmaste tu mail. Revisá tu casilla.";
  if (m.includes("password should be")) return "La contraseña tiene que tener al menos 6 caracteres.";
  if (m.includes("rate limit") || m.includes("security purposes")) return "Demasiados intentos. Esperá un rato y probá de nuevo.";
  if (m.includes("token has expired") || m.includes("otp") || m.includes("invalid token")) return "El código no es válido o ya venció. Pedí uno nuevo.";
  if (m.includes("same password") || m.includes("different from the old")) return "La contraseña nueva tiene que ser distinta de la anterior.";
  if (m.includes("fetch")) return "No hay conexión. Para entrar la primera vez necesitás internet.";
  return "No se pudo completar. Probá de nuevo.";
}
