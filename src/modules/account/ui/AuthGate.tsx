"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { env } from "@/shared/config/env";
import { OfflineError, UnauthorizedError } from "@/shared/api";
import { t } from "@/shared/i18n";
import { Button } from "@/shared/ui";
import { signOut, startSync, stopSync } from "../application/sync-session";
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

function Gate({ children }: { children: ReactNode }) {
  const session = useSession();
  if (session.status === "loading") return <Splash text={t("Loading…")} />;
  if (session.status === "signedOut") return <LoginScreen />;
  const userId = session.session.user.id;
  // key: con otra cuenta se empieza de cero, sin mostrar la app hasta tener sus datos.
  return (
    <SyncedApp key={userId} userId={userId}>
      {children}
    </SyncedApp>
  );
}

type Prep = { status: "preparing" } | { status: "ready" } | { status: "failed"; message: string };

function describeFailure(error: unknown): string {
  if (error instanceof UnauthorizedError) return t("Your session has expired. Sign in again.");
  if (error instanceof OfflineError) return t("You need internet to sign in on this device for the first time.");
  return t("Your data couldn't be loaded. Try again in a moment.");
}

/** Prepara el dispositivo para la cuenta que entró, mantiene la sincronización andando y muestra la app. */
function SyncedApp({ userId, children }: { userId: string; children: ReactNode }) {
  const queryClient = useQueryClient();
  const [prep, setPrep] = useState<Prep>({ status: "preparing" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    startSync(userId, queryClient)
      .then(() => alive && setPrep({ status: "ready" }))
      .catch((error: unknown) => {
        console.warn("[sync] no se pudo preparar el dispositivo", error);
        if (alive) setPrep({ status: "failed", message: describeFailure(error) });
      });
    return () => {
      alive = false;
      stopSync();
    };
  }, [userId, queryClient, attempt]);

  if (prep.status === "preparing") return <Splash text={t("Getting your data ready…")} />;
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
          {t("Try again")}
        </Button>
        <Button variant="ghost" onClick={() => void signOut(queryClient)}>
          {t("Sign out")}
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
