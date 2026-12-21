"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Icon } from "./Icon";
import { usePresence } from "./use-presence";
import { cn } from "@/shared/lib/cn";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Línea chica debajo del título (ej. un resumen). */
  subtitle?: ReactNode;
  /** Botones a la izquierda de la X (ej. anterior / siguiente). */
  actions?: ReactNode;
  children: ReactNode;
}

/**
 * Ventana centrada en el medio de la pantalla, también en el celular (a diferencia de Sheet, que sube desde abajo).
 * Si el contenido es largo, se desplaza adentro. Se cierra con Escape, tocando afuera o con la X.
 */
export function Dialog({ open, onClose, title, subtitle, actions, children }: DialogProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    // Mientras está abierta, la pantalla de atrás no se mueve.
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  const { mounted, closing } = usePresence(open);
  if (!mounted) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center bg-scrim p-4 sm:p-6",
        closing ? "pointer-events-none animate-[fade-out_180ms_ease-in_forwards]" : "animate-[fade-in_200ms_ease-out]",
      )}
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "flex max-h-[min(88dvh,760px)] w-full max-w-xl flex-col overflow-hidden rounded-3xl bg-surface shadow-xl",
          closing ? "animate-[pop-out_160ms_ease-in_forwards]" : "animate-[pop-in_220ms_cubic-bezier(0.32,0.72,0,1)]",
        )}
      >
        <div className="flex items-start gap-2 border-b border-line-soft px-5 pt-4 pb-3">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-1.5">
            <h2 id={titleId} className="font-display text-xl leading-tight font-bold first-letter:uppercase">
              {title}
            </h2>
            {subtitle && <div className="text-[13px] text-muted">{subtitle}</div>}
          </div>
          {actions}
          <button
            type="button"
            data-autofocus
            onClick={onClose}
            aria-label="Cerrar"
            className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-xl text-muted hover:bg-surface-muted"
          >
            <Icon name="close" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  );
}
