"use client";

import { useId, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Icon } from "./Icon";

interface DisclosureProps {
  open: boolean;
  onToggle: () => void;
  header: ReactNode;
  children: ReactNode;
  className?: string;
  highlighted?: boolean;
  /** Control que va a la izquierda de la cabecera, fuera del botón (por ejemplo, una casilla). */
  leading?: ReactNode;
}

/** Tarjeta desplegable: la cabecera es un botón, el contenido aparece debajo. */
export function Disclosure({ open, onToggle, header, children, className, highlighted, leading }: DisclosureProps) {
  const contentId = useId();
  return (
    <div className={cn("rounded-2xl border-2 bg-surface", highlighted ? "border-gym" : "border-transparent", className)}>
      <div className="flex items-center">
        {leading && <div className="flex-none py-2 pl-3">{leading}</div>}
        <button
          type="button"
          aria-expanded={open}
          aria-controls={contentId}
          onClick={onToggle}
          className={cn(
            "flex min-h-14 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-2xl py-3 pr-3.5 text-left transition-colors hover:bg-surface-muted/60",
            leading ? "pl-3" : "pl-3.5",
          )}
        >
          <div className="min-w-0 flex-1">{header}</div>
          <Icon name={open ? "chevronUp" : "chevronDown"} size={18} className="flex-none text-muted" />
        </button>
      </div>
      {open && (
        <div id={contentId} className="px-3.5 pb-3.5">
          {children}
        </div>
      )}
    </div>
  );
}
