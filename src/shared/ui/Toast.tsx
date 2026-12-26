"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { t } from "@/shared/i18n";

interface ToastAction {
  label: string;
  onClick: () => void;
}

interface ToastOptions {
  message: string;
  action?: ToastAction;
  durationMs?: number;
}

interface ToastState extends ToastOptions {
  id: number;
}

interface ToastApi {
  show: (options: ToastOptions) => void;
  /** Atajo para acciones reversibles: muestra "Deshacer". */
  showUndo: (message: string, undo: () => void) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clear = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setToast(null);
  }, []);

  const show = useCallback((options: ToastOptions) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ ...options, id: Date.now() });
    timer.current = setTimeout(() => setToast(null), options.durationMs ?? 4000);
  }, []);

  const api = useMemo<ToastApi>(
    () => ({
      show,
      showUndo: (message, undo) => show({ message, action: { label: t("Undo"), onClick: undo } }),
    }),
    [show],
  );

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        // Arriba de las ventanas: si no, "Deshacer" no se podría tocar con una abierta.
        className="pointer-events-none fixed bottom-24 left-4 right-24 z-60 max-w-md sm:left-8 lg:bottom-8 lg:left-[calc(15rem_+_max(0px,(100vw_-_79rem)/2)_+_2.5rem)]"
      >
        {toast && (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex min-h-11 items-center justify-between gap-2.5 rounded-2xl bg-inverse py-1.5 pl-4 pr-1.5 text-inverse-ink shadow-lg"
          >
            <span className="text-sm">{toast.message}</span>
            {toast.action && (
              <button
                type="button"
                className="min-h-11 cursor-pointer rounded-xl px-3.5 text-sm font-bold text-accent-soft"
                onClick={() => {
                  toast.action?.onClick();
                  clear();
                }}
              >
                {toast.action.label}
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast debe usarse dentro de <ToastProvider>");
  return ctx;
}
