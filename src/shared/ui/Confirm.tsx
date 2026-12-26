"use client";

import { createContext, useCallback, useContext, useId, useRef, useState, type ReactNode } from "react";
import { t } from "@/shared/i18n";
import { cn } from "../lib/cn";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { useModalLayer } from "./use-modal-layer";

export interface ConfirmOptions {
  title: string;
  message?: string;
  /** Texto del botón que confirma. Por defecto "Eliminar". */
  confirmLabel?: string;
  cancelLabel?: string;
  /** "danger" (rojo) para lo que borra algo; "neutral" para el resto. Por defecto "danger". */
  tone?: "danger" | "neutral";
}

type Confirm = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<Confirm | null>(null);

/** Pide confirmación antes de una acción importante (borrar, reemplazar, cerrar sesión). */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((ok: boolean) => void) | null>(null);

  const confirm = useCallback<Confirm>((next) => {
    resolver.current?.(false);
    setOptions(next);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const finish = useCallback((ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = null;
    setOptions(null);
  }, []);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {options && <ConfirmDialog options={options} onFinish={finish} />}
    </ConfirmContext.Provider>
  );
}

/** Ventana centrada: ícono, título, explicación, la acción a lo ancho y "Cancelar" debajo. */
function ConfirmDialog({ options, onFinish }: { options: ConfirmOptions; onFinish: (ok: boolean) => void }) {
  const titleId = useId();
  const messageId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const danger = (options.tone ?? "danger") === "danger";

  // El foco arranca en "Cancelar": con Enter no se confirma sin querer. Escape cancela.
  useModalLayer(panelRef, { open: true, onClose: () => onFinish(false), initialFocus: () => cancelRef.current });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <button
        type="button"
        aria-label={options.cancelLabel ?? t("Cancel")}
        tabIndex={-1}
        onClick={() => onFinish(false)}
        className="absolute inset-0 cursor-default bg-black/45 backdrop-blur-[2px]"
      />
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={options.message ? messageId : undefined}
        className="relative flex w-full max-w-[340px] flex-col items-center gap-2 rounded-3xl bg-surface px-5 pt-6 pb-3 text-center shadow-2xl"
      >
        <span aria-hidden="true" className={cn("mb-1 flex size-12 items-center justify-center rounded-full", danger ? "bg-danger/10 text-danger" : "bg-line-soft text-ink")}>
          <Icon name={danger ? "trash" : "alert"} size={22} />
        </span>
        <h2 id={titleId} className="font-display text-lg leading-snug font-bold">
          {options.title}
        </h2>
        {options.message && (
          <p id={messageId} className="text-sm text-muted">
            {options.message}
          </p>
        )}
        <div className="mt-3 flex w-full flex-col gap-1">
          <Button size="lg" variant={danger ? "danger" : "primary"} className="w-full" onClick={() => onFinish(true)}>
            {options.confirmLabel ?? t("Delete")}
          </Button>
          <Button ref={cancelRef} size="lg" variant="ghost" className="w-full text-muted" onClick={() => onFinish(false)}>
            {options.cancelLabel ?? t("Cancel")}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function useConfirm(): Confirm {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error("useConfirm necesita un ConfirmProvider");
  return confirm;
}
