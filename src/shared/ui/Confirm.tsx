"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { Button } from "./Button";
import { Sheet } from "./Sheet";

export interface ConfirmOptions {
  title: string;
  message?: string;
  /** Texto del botón que confirma. Por defecto "Eliminar". */
  confirmLabel?: string;
}

type Confirm = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<Confirm | null>(null);

/** Pide confirmación antes de una acción que borra algo. */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((ok: boolean) => void) | null>(null);

  const confirm = useCallback<Confirm>((next) => {
    resolver.current?.(false);
    setOptions(next);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const finish = (ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = null;
    setOptions(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Sheet open={options !== null} onClose={() => finish(false)} title={options?.title ?? ""}>
        {options && (
          <div className="flex flex-col gap-3">
            {options.message && <p className="text-sm text-muted">{options.message}</p>}
            <div className="grid grid-cols-2 gap-2">
              <Button size="lg" onClick={() => finish(false)}>
                Cancelar
              </Button>
              <Button size="lg" variant="danger" onClick={() => finish(true)}>
                {options.confirmLabel ?? "Eliminar"}
              </Button>
            </div>
          </div>
        )}
      </Sheet>
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): Confirm {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error("useConfirm necesita un ConfirmProvider");
  return confirm;
}
