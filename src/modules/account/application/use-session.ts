import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { getSupabase } from "../infrastructure/supabase-client";

export type SessionState = { status: "loading" } | { status: "signedOut" } | { status: "signedIn"; session: Session };

/** La sesión actual. Se guarda en el dispositivo, así que sirve también sin internet. */
export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>({ status: "loading" });
  useEffect(() => {
    const supabase = getSupabase();
    let alive = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (alive) setState(data.session ? { status: "signedIn", session: data.session } : { status: "signedOut" });
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setState(session ? { status: "signedIn", session } : { status: "signedOut" });
    });
    return () => {
      alive = false;
      data.subscription.unsubscribe();
    };
  }, []);
  return state;
}

/** Traduce los errores de Supabase a algo entendible. */
export function describeAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Mail o contraseña incorrectos.";
  if (m.includes("already registered")) return "Ya hay una cuenta con ese mail. Entrá con tu contraseña.";
  if (m.includes("email not confirmed")) return "Todavía no confirmaste tu mail. Revisá tu casilla.";
  if (m.includes("password should be")) return "La contraseña tiene que tener al menos 6 caracteres.";
  if (m.includes("rate limit")) return "Demasiados intentos. Esperá un rato y probá de nuevo.";
  if (m.includes("fetch")) return "No hay conexión. Para entrar la primera vez necesitás internet.";
  return "No se pudo completar. Probá de nuevo.";
}
