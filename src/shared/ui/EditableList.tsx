"use client";

import { useState, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Button } from "./Button";
import { Icon } from "./Icon";

interface EditableRowProps {
  value: string;
  /** Qué es la fila, para los lectores de pantalla (ej. "Nombre del tema"). */
  label: string;
  onRename: (value: string) => void;
  onRemove: () => void;
  /** Algo a la izquierda del nombre (ej. un ícono o un dato). */
  leading?: ReactNode;
  /** Algo a la derecha, antes de quitar (ej. minutos). */
  trailing?: ReactNode;
  className?: string;
}

/** Fila con un nombre que se corrige tocándolo (se guarda al salir) y un botón para quitarla. */
export function EditableRow({ value, label, onRename, onRemove, leading, trailing, className }: EditableRowProps) {
  return (
    <div className={cn("flex min-h-12 items-center gap-1 rounded-xl border border-line bg-surface pl-3", className)}>
      {leading}
      <input
        // Se vuelve a montar si el valor cambia desde afuera (por ejemplo, al deshacer).
        key={value}
        aria-label={label}
        defaultValue={value}
        onBlur={(e) => {
          const next = e.target.value.trim();
          if (next && next !== value) onRename(next);
          else e.target.value = value;
        }}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        className="h-11 min-w-0 flex-1 bg-transparent text-[15px] outline-none"
      />
      {trailing}
      <button type="button" aria-label={`Quitar ${value}`} onClick={onRemove} className="flex size-11 flex-none cursor-pointer items-center justify-center text-muted">
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}

interface AddFormProps {
  label: string;
  placeholder: string;
  onAdd: (value: string) => void;
  buttonLabel?: string;
}

/** Campo para agregar un elemento a una lista. */
export function AddForm({ label, placeholder, onAdd, buttonLabel = "Agregar" }: AddFormProps) {
  const [draft, setDraft] = useState("");
  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!draft.trim()) return;
        onAdd(draft.trim());
        setDraft("");
      }}
    >
      <input
        aria-label={label}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={placeholder}
        className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-[15px]"
      />
      <Button type="submit" className="h-12" disabled={!draft.trim()}>
        {buttonLabel}
      </Button>
    </form>
  );
}
