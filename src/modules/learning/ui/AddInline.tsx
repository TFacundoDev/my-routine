"use client";

import { useState } from "react";
import { Icon } from "@/shared/ui";

interface AddInlineProps {
  /** Texto del botón, ej. "Agregar concepto". */
  label: string;
  placeholder: string;
  onAdd: (value: string) => void;
}

/** Botón chico "+ Agregar…" que se convierte en un campo; Enter agrega y deja el campo listo para otro. */
export function AddInline({ label, placeholder, onAdd }: AddInlineProps) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-11 cursor-pointer items-center gap-1.5 self-start rounded-lg px-1 text-sm font-semibold text-accent"
      >
        <Icon name="plus" size={16} strokeWidth={2.5} />
        {label}
      </button>
    );
  }
  return (
    <form
      className="flex items-center gap-1.5"
      onSubmit={(e) => {
        e.preventDefault();
        const input = e.currentTarget.elements.namedItem("value") as HTMLInputElement;
        const value = input.value.trim();
        if (value) onAdd(value);
        input.value = "";
      }}
    >
      <input
        name="value"
        autoFocus
        aria-label={label}
        placeholder={placeholder}
        onBlur={(e) => {
          const value = e.target.value.trim();
          if (value) onAdd(value);
          setOpen(false);
        }}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          // Cancela, sin cerrar también la ventana donde está el campo.
          e.preventDefault();
          setOpen(false);
        }}
        className="h-10 min-w-0 flex-1 rounded-lg border border-accent bg-surface px-2.5 text-[15px] outline-none"
      />
    </form>
  );
}
