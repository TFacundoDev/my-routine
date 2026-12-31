"use client";

import type { ClipboardEvent } from "react";
import { useKeptText } from "../hooks/use-kept-text";
import { cn } from "../lib/cn";
import { Icon } from "./Icon";
import { TONES, type Tone } from "./tones";

interface AddButtonProps {
  tone: Tone;
  onClick: () => void;
  children: string;
  /** Con un texto largo adentro: alineado a la izquierda. */
  start?: boolean;
}

/** El botón que suma algo al final de una lista, con el fondo suave de su sección. */
export function AddButton({ tone, onClick, children, start = false }: AddButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex min-h-13 w-full cursor-pointer items-center gap-2 rounded-2xl px-3 text-[15px] font-semibold transition-transform active:scale-[0.98]",
        start ? "text-left" : "justify-center",
        TONES[tone].soft,
      )}
    >
      <Icon name="plus" size={20} strokeWidth={2.5} className="flex-none" />
      <span className="min-w-0 break-words">{children}</span>
    </button>
  );
}

interface AddFieldProps {
  tone: Tone;
  /** Qué se escribe y qué hace el botón, para los lectores de pantalla. */
  label: string;
  addLabel: string;
  placeholder: string;
  onAdd: (text: string) => void;
  onPaste?: (event: ClipboardEvent<HTMLInputElement>) => void;
  /** Con un nombre propio, lo que quedó a medio escribir sigue ahí al volver. */
  keep?: string;
  /** El fondo, si no va adentro de una tarjeta. */
  className?: string;
}

/** Un renglón más de la lista donde se escribe algo nuevo. Enter o el botón (que aparece al escribir) lo suman. */
export function AddField({ tone, label, addLabel, placeholder, onAdd, onPaste, keep, className = "bg-bg" }: AddFieldProps) {
  const [text, setText] = useKeptText(keep);
  const empty = !text.trim();
  return (
    <form
      className={cn("flex min-h-13 items-center rounded-2xl pr-1", className)}
      onSubmit={(e) => {
        e.preventDefault();
        if (empty) return;
        onAdd(text.trim());
        setText("");
      }}
    >
      <label className="flex min-w-0 flex-1 cursor-text items-center">
        <span aria-hidden="true" className={cn("flex size-11 flex-none items-center justify-center", TONES[tone].text)}>
          <Icon name="plus" size={20} strokeWidth={2.5} />
        </span>
        {/* Sin recuadro: el cursor ya muestra dónde se escribe. */}
        <input
          aria-label={label}
          placeholder={placeholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onPaste={onPaste}
          className="h-13 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted"
        />
      </label>
      <button
        type="submit"
        aria-label={addLabel}
        disabled={empty}
        className={cn("flex size-11 flex-none cursor-pointer items-center justify-center rounded-xl", empty && "invisible")}
      >
        <span className={cn("flex size-9 items-center justify-center rounded-xl", TONES[tone].solid)}>
          <Icon name="check" size={18} strokeWidth={3} />
        </span>
      </button>
    </form>
  );
}
