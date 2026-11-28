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
}

/** Tarjeta desplegable: la cabecera es un botón, el contenido aparece debajo. */
export function Disclosure({ open, onToggle, header, children, className, highlighted }: DisclosureProps) {
  const contentId = useId();
  return (
    <div className={cn("rounded-2xl border-2 bg-surface", highlighted ? "border-gym" : "border-transparent", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={onToggle}
        className="flex min-h-14 w-full cursor-pointer items-center gap-3 px-3.5 py-3 text-left"
      >
        <div className="min-w-0 flex-1">{header}</div>
        <Icon name={open ? "chevronUp" : "chevronDown"} size={18} className="flex-none text-muted" />
      </button>
      {open && (
        <div id={contentId} className="px-3.5 pb-3.5">
          {children}
        </div>
      )}
    </div>
  );
}
