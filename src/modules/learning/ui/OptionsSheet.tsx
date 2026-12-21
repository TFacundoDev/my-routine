"use client";

import { Sheet } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";

export interface SheetOption {
  label: string;
  hint?: string;
  danger?: boolean;
  onSelect: () => void;
}

interface OptionsSheetProps {
  title: string;
  open: boolean;
  onClose: () => void;
  options: SheetOption[];
}

/** Menú de opciones de un tema, categoría o proyecto. Elegir una cierra el menú. */
export function OptionsSheet({ title, open, onClose, options }: OptionsSheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <div className="flex flex-col gap-2">
        {options.map((o) => (
          <button
            key={o.label}
            type="button"
            onClick={() => {
              onClose();
              o.onSelect();
            }}
            className={cn(
              "flex min-h-13 cursor-pointer flex-col items-start justify-center gap-0.5 rounded-2xl border border-line px-3.5 py-2.5 text-left hover:bg-surface-muted",
              o.danger && "text-danger",
            )}
          >
            <span className="text-[15px] font-semibold">{o.label}</span>
            {o.hint && <span className="text-[13px] text-muted">{o.hint}</span>}
          </button>
        ))}
      </div>
    </Sheet>
  );
}
