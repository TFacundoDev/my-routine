"use client";

import { useEffect } from "react";
import { t } from "@/shared/i18n";
import { Button } from "@/shared/ui";

interface ErrorScreenProps {
  error: Error;
  onRetry: () => void;
}

/** Lo que se ve si una pantalla se rompe, en vez de quedar en blanco. Los datos no se tocan. */
export function ErrorScreen({ error, onRetry }: ErrorScreenProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div role="alert" className="flex min-h-[70dvh] flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="font-display text-2xl font-bold">{t("This screen stopped working")}</h1>
      <p className="max-w-sm text-[15px] text-muted">{t("Your data is safe. Try again, and if it keeps happening, reload the app.")}</p>
      <div className="mt-2 flex gap-2">
        <Button variant="primary" size="lg" onClick={onRetry}>
          {t("Try again")}
        </Button>
        <Button size="lg" onClick={() => window.location.reload()}>
          {t("Reload")}
        </Button>
      </div>
    </div>
  );
}
