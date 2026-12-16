"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { env } from "@/shared/config/env";
import { Button } from "@/shared/ui";
import { startSync, stopSync } from "../application/sync-session";
import { useSession } from "../application/use-session";
import { LoginScreen } from "./LoginScreen";

/**
 * Con las cuentas encendidas: sin sesión muestra el login; con sesión arranca la sincronización
 * y muestra la app. Con las cuentas apagadas, no hace nada.
 */
export function AuthGate({ children }: { children: ReactNode }) {
  if (!env.sync.enabled) return children;
  return <Gate>{children}</Gate>;
}

type Prep = { status: "preparing" } | { status: "ready" } | { status: "failed"; message: string };

function Gate({ children }: { children: ReactNode }) {
  const session = useSession();
  const queryClient = useQueryClient();
  const userId = session.status === "signedIn" ? session.session.user.id : null;
  const [prep, setPrep] = useState<Prep>({ status: "preparing" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!userId) return;
    let alive = true;
    startSync(userId, queryClient)
      .then(() => alive && setPrep({ status: "ready" }))
      .catch((error: unknown) => {
        console.warn("[sync] no se pudo preparar el dispositivo", error);
        if (alive) setPrep({ status: "failed", message: "Para entrar la primera vez en este dispositivo necesitás internet." });
      });
    return () => {
      alive = false;
      stopSync();
    };
  }, [userId, queryClient, attempt]);

  if (session.status === "loading") return <Splash text="Cargando…" />;
  if (session.status === "signedOut") return <LoginScreen />;
  if (prep.status === "preparing") return <Splash text="Preparando tus datos…" />;
  if (prep.status === "failed")
    return (
      <Splash text={prep.message}>
        <Button
          variant="primary"
          onClick={() => {
            setPrep({ status: "preparing" });
            setAttempt((n) => n + 1);
          }}
        >
          Reintentar
        </Button>
      </Splash>
    );
  return children;
}

function Splash({ text, children }: { text: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-bg px-6 text-center">
      <p className="text-sm text-muted">{text}</p>
      {children}
    </div>
  );
}
