"use client";

import { useState, type ReactNode } from "react";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";

interface InlineTextProps {
  value: string;
  /** Qué es, para los lectores de pantalla (ej. "Concepto"). */
  label: string;
  onSave: (value: string) => void;
  /** Si se pasa, al editar aparece un botón para borrarlo. */
  onDelete?: () => void;
  className?: string;
  /** Contenido del texto cuando no se está editando (por defecto, el valor). */
  children?: ReactNode;
  /** Arranca editando (ej. recién creado o al elegir "Renombrar"). */
  startEditing?: boolean;
  onEditingChange?: (editing: boolean) => void;
}

/** Texto que se edita tocándolo: Enter o salir del campo guarda, Escape cancela. */
export function InlineText({ value, label, onSave, onDelete, className, children, startEditing = false, onEditingChange }: InlineTextProps) {
  const [editing, setEditingState] = useState(startEditing);
  const setEditing = (next: boolean) => {
    setEditingState(next);
    onEditingChange?.(next);
  };

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        aria-label={t("{label}: {value}. Tap to edit", { label, value })}
        className={cn("min-h-11 min-w-0 flex-1 cursor-text py-2 text-left", className)}
      >
        {children ?? value}
      </button>
    );
  }

  return (
    <span className="flex min-w-0 flex-1 items-center gap-1">
      <input
        autoFocus
        aria-label={label}
        defaultValue={value}
        onFocus={(e) => e.currentTarget.select()}
        onBlur={(e) => {
          const next = e.target.value.trim();
          if (next && next !== value) onSave(next);
          setEditing(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") {
            // Cancela lo escrito, sin cerrar también la ventana donde está el campo.
            e.preventDefault();
            e.currentTarget.value = value;
            e.currentTarget.blur();
          }
        }}
        className="h-10 min-w-0 flex-1 rounded-lg border border-accent bg-surface px-2.5 text-[15px] outline-none"
      />
      {onDelete && (
        <button
          type="button"
          aria-label={t("Delete {value}", { value })}
          // mousedown: que borrar gane antes de que el campo pierda el foco y se cierre.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            setEditing(false);
            onDelete();
          }}
          className="flex size-10 flex-none cursor-pointer items-center justify-center rounded-lg text-danger hover:bg-danger-soft"
        >
          <Icon name="trash" size={18} />
        </button>
      )}
    </span>
  );
}
