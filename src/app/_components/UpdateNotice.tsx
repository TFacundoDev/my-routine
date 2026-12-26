"use client";

import { useEffect, useState } from "react";
import { env } from "@/shared/config/env";
import { t } from "@/shared/i18n";
import { Button, Icon } from "@/shared/ui";
import { changesOf, publishedSchema, type Change } from "../_releases/release";
import { RELEASES } from "../_releases/releases";
import { ChangeList } from "./ChangeList";

/** Cada cuánto se pregunta si hay versión nueva mientras la app está abierta. */
const CHECK_EVERY_MS = 10 * 60 * 1000;

/** Cuántos cambios se cuentan en el aviso, para que no tape la pantalla. El resto se ve en Ajustes. */
const MAX_CHANGES = 4;

/**
 * Aviso "Hay una versión nueva": la app instalada puede quedar abierta días con la versión vieja.
 * Al abrirla, al volver a ella y cada 10 minutos pregunta cuál es la versión publicada; si cambió,
 * cuenta qué trae y ofrece recargar. Sin internet no pasa nada. En la compu ("dev") no pregunta.
 */
export function UpdateNotice() {
  const [available, setAvailable] = useState(false);
  const [changes, setChanges] = useState<Change[]>([]);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (env.appVersion === "dev") return;
    let alive = true;
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const response = await fetch(`/api/version?since=${RELEASES[0].version}`, { cache: "no-store" });
        if (!response.ok) return;
        const { version, releases } = publishedSchema.parse(await response.json());
        if (!alive || version === "dev" || version === env.appVersion) return;
        setChanges(changesOf(releases));
        setAvailable(true);
      } catch {
        // Sin conexión, o una respuesta que no se entiende: se vuelve a intentar más tarde.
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
  const shown = changes.slice(0, MAX_CHANGES);
  const rest = changes.length - shown.length;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-[max(env(safe-area-inset-top),12px)]">
      <section
        role="status"
        aria-label={t("There's a new version")}
        className="pointer-events-auto flex max-h-[80dvh] w-full max-w-md animate-[fade-in_200ms_ease-out] flex-col gap-3.5 overflow-y-auto rounded-3xl border border-line bg-surface p-4 text-ink shadow-xl"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg leading-tight font-bold">{t("There's a new version")}</h2>
          <button
            type="button"
            aria-label={t("Later")}
            onClick={() => setDismissed(true)}
            className="-my-1.5 -mr-1.5 flex size-11 flex-none cursor-pointer items-center justify-center rounded-xl text-muted hover:text-ink"
          >
            <Icon name="close" size={18} />
          </button>
        </div>
        {shown.length > 0 && <ChangeList changes={shown} />}
        {rest > 0 && <p className="text-[13px] text-muted">{t("And {count} more, in Settings → What's new.", { count: rest })}</p>}
        <Button variant="primary" onClick={() => window.location.reload()}>
          {t("Update")}
        </Button>
      </section>
    </div>
  );
}
