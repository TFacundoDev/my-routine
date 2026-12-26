import type { ReactNode } from "react";
import { t } from "@/shared/i18n";
import { cn } from "../lib/cn";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { TONES, type Tone } from "./tones";

interface HeroInputProps {
  /** Qué se escribe, para los lectores de pantalla. */
  label: string;
  value: string;
  onChange: (value: string) => void;
  tone: Tone;
  placeholder?: string;
  autoFocus?: boolean;
  onBlur?: () => void;
  className?: string;
}

/** El nombre de lo que se edita, en grande y sobre el color de su sección. El lápiz avisa que se puede tocar. */
export function HeroInput({ label, value, onChange, tone, placeholder, autoFocus, onBlur, className = "rounded-2xl px-5 py-4" }: HeroInputProps) {
  return (
    <label
      className={cn(
        "flex cursor-text items-center gap-2 outline-offset-2 outline-accent has-[textarea:focus-visible]:outline-2",
        tone === "neutral" ? "bg-bg text-ink" : TONES[tone].solid,
        className,
      )}
    >
      {/* textarea y no input: un nombre largo pasa al renglón de abajo en vez de cortarse. Enter guarda. */}
      <textarea
        rows={1}
        aria-label={label}
        value={value}
        autoFocus={autoFocus}
        placeholder={placeholder}
        onFocus={(e) => autoFocus && e.currentTarget.select()}
        onChange={(e) => onChange(e.target.value.replace(/\n/g, " "))}
        onBlur={onBlur}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          if (e.currentTarget.form) e.currentTarget.form.requestSubmit();
          else e.currentTarget.blur();
        }}
        className="field-sizing-content min-w-0 flex-1 resize-none bg-transparent font-display !text-[22px] leading-tight font-bold placeholder:text-current/60 !outline-none"
      />
      <Icon name="edit" size={18} className="flex-none opacity-80" />
    </label>
  );
}

interface SheetActionsProps {
  saveLabel?: string;
  disabled?: boolean;
  /** Sin esto no aparece el tacho (por ejemplo, al crear algo nuevo). */
  onDelete?: () => void;
  deleteLabel?: string;
}

/** Los botones de abajo de una ventana de editar: el tacho rojo y Guardar. Va adentro del form. */
export function SheetActions({ saveLabel = t("Save"), disabled, onDelete, deleteLabel = t("Delete") }: SheetActionsProps) {
  return (
    <div className="flex gap-2">
      {onDelete && (
        <button
          type="button"
          aria-label={deleteLabel}
          title={deleteLabel}
          onClick={onDelete}
          className="flex size-13 flex-none cursor-pointer items-center justify-center rounded-xl bg-danger-soft text-danger-ink transition-transform active:scale-90"
        >
          <Icon name="trash" size={20} />
        </button>
      )}
      <Button type="submit" variant="primary" size="lg" className="flex-1" disabled={disabled}>
        {saveLabel}
      </Button>
    </div>
  );
}

/** El botón de borde punteado que suma algo al final de una lista. */
export function DashedButton({ tone, onClick, children }: { tone: Tone; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex min-h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed text-[15px] font-semibold transition-transform active:scale-[0.98]",
        TONES[tone].border,
        TONES[tone].text,
      )}
    >
      <Icon name="plus" size={20} strokeWidth={2.5} />
      {children}
    </button>
  );
}
