"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Icon } from "./Icon";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

/** Panel que sube desde abajo. Se cierra con Escape, tocando afuera o con la X. */
export function Sheet({ open, onClose, title, children }: SheetProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  // onClose suele ser una función nueva en cada render: se guarda en un ref para que
  // escribir en un campo no vuelva a disparar el efecto y le robe el foco.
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
    // Foco inicial solo al abrir: el primer campo si hay, si no el primer botón.
    const panel = panelRef.current;
    (panel?.querySelector<HTMLElement>("input, textarea") ?? panel?.querySelector<HTMLElement>("button"))?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  return (
    // En celular sube desde abajo; en pantallas más grandes se abre como ventana centrada.
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-scrim sm:items-center sm:p-6" onClick={onClose}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90dvh] w-full max-w-lg flex-col rounded-t-3xl bg-surface pt-4 sm:max-h-[85dvh] sm:rounded-3xl sm:shadow-xl"
      >
        <div className="mb-3 flex flex-none items-center justify-between px-5">
          <h2 id={titleId} className="font-display text-xl font-bold">
            {title}
          </h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="flex size-11 cursor-pointer items-center justify-center rounded-xl text-muted">
            <Icon name="close" />
          </button>
        </div>
        {/* Si el contenido es largo, scrollea por dentro y el título queda fijo. */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-8 sm:pb-6">{children}</div>
      </div>
    </div>
  );
}
