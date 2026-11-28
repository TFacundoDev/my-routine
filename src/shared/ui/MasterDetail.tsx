import type { ReactNode } from "react";
import { cn } from "../lib/cn";

/**
 * Lista y detalle, para pantallas grandes: a la izquierda una lista para elegir,
 * a la derecha el contenido de lo elegido. En el celular cada pantalla usa su
 * versión con secciones desplegables.
 */
export function MasterDetail({ list, children, listWidth = "280px", className }: { list: ReactNode; children: ReactNode; listWidth?: string; className?: string }) {
  return (
    <div className={cn("grid items-start gap-6", className)} style={{ gridTemplateColumns: `${listWidth} minmax(0, 1fr)` }}>
      <div className="sticky top-6 flex max-h-[calc(100dvh-3rem)] flex-col gap-1 overflow-y-auto">{list}</div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

interface MasterItemProps {
  title: ReactNode;
  subtitle?: ReactNode;
  active: boolean;
  onSelect: () => void;
  /** Algo a la izquierda que no forma parte del botón (por ejemplo, una casilla). */
  leading?: ReactNode;
  trailing?: ReactNode;
}

export function MasterItem({ title, subtitle, active, onSelect, leading, trailing }: MasterItemProps) {
  return (
    <div className={cn("flex items-center rounded-xl transition-colors", active ? "bg-surface shadow-sm" : "hover:bg-surface/60")}>
      {leading && <div className="flex-none py-1.5 pl-2.5">{leading}</div>}
      <button
        type="button"
        aria-current={active ? "true" : undefined}
        onClick={onSelect}
        className={cn("flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-2 py-2 pr-3 text-left", leading ? "pl-2.5" : "pl-3")}
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className={cn("truncate text-[15px]", active ? "font-semibold" : "font-medium")}>{title}</span>
          {subtitle && <span className="truncate text-[13px] text-muted">{subtitle}</span>}
        </span>
        {trailing}
      </button>
    </div>
  );
}
