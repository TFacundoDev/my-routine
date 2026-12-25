"use client";

import { useEffect, useState } from "react";
import { env } from "@/shared/config/env";
import { Button, Icon } from "@/shared/ui";

/** Cada cuánto se pregunta si hay versión nueva mientras la app está abierta. */
const CHECK_EVERY_MS = 10 * 60 * 1000;

/**
 * Aviso "Hay una versión nueva": la app instalada puede quedar abierta días con la versión vieja.
 * Al abrirla, al volver a ella y cada 10 minutos pregunta cuál es la versión publicada; si cambió,
 * ofrece recargar. Sin internet no pasa nada. En la compu ("dev") no pregunta.
 */
export function UpdateNotice() {
  const [available, setAvailable] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (env.appVersion === "dev") return;
    let alive = true;
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const response = await fetch("/api/version", { cache: "no-store" });
        if (!response.ok) return;
        const { version } = (await response.json()) as { version?: string };
        if (alive && version && version !== "dev" && version !== env.appVersion) setAvailable(true);
      } catch {
        // Sin conexión: se vuelve a intentar más tarde.
      }
    };
    const first = window.setTimeout(() => void check(), 3000);
    const timer = window.setInterval(() => void check(), CHECK_EVERY_MS);
    const onVisible = () => void check();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      alive = false;
      window.clearTimeout(first);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  if (!available || dismissed) return null;
  return (
    <div role="status" className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-[max(env(safe-area-inset-top),12px)]">
      <div className="flex w-full max-w-md items-center gap-2 rounded-2xl bg-inverse py-2 pr-2 pl-4 text-inverse-ink shadow-lg">
        <span className="min-w-0 flex-1 text-sm">
          <span className="font-semibold">There&apos;s a new version</span>
          <span className="opacity-75"> with improvements.</span>
        </span>
        <Button variant="accent" onClick={() => window.location.reload()}>
          Update
        </Button>
        <button
          type="button"
          aria-label="Later"
          onClick={() => setDismissed(true)}
          className="flex size-10 flex-none cursor-pointer items-center justify-center rounded-xl opacity-75 hover:opacity-100"
        >
          <Icon name="close" size={18} />
        </button>
      </div>
    </div>
  );
}
