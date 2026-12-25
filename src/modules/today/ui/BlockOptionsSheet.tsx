"use client";

import Link from "next/link";
import { Sheet } from "@/shared/ui";
import { formatKm, type PlannedBlock } from "../domain/day";

interface BlockOptionsSheetProps {
  block: PlannedBlock | null;
  skipped: boolean;
  /** Km anotados, si es un bloque de correr ya marcado. */
  km: number | null;
  onClose: () => void;
  onSkip: (skip: boolean) => void;
  onReplace: () => void;
  onEditKm: () => void;
  onRemove: () => void;
}

/** Menú «…» de un bloque: lo que se puede cambiar solo por hoy. */
export function BlockOptionsSheet({ block, skipped, km, onClose, onSkip, onReplace, onEditKm, onRemove }: BlockOptionsSheetProps) {
  return (
    <Sheet open={block !== null} onClose={onClose} title={block?.title ?? ""}>
      {block && (
        <div className="flex flex-col gap-2">
          {skipped ? (
            <SheetAction title="Volver a sumarlo a hoy" text="Vuelve a contar en tu avance." onClick={() => onSkip(false)} />
          ) : block.extra ? null : (
            <>
              <SheetAction title="Hoy no lo hago" text="Se deja de contar solo por hoy. Mañana aparece como siempre." onClick={() => onSkip(true)} />
              <SheetAction title="Reemplazarlo solo hoy" text="Ponés otra cosa en su horario. Mañana vuelve como siempre." onClick={onReplace} />
            </>
          )}
          {km !== null && !skipped && <SheetAction title="Cambiar los km" text={`Anotaste ${formatKm(km)}.`} onClick={onEditKm} />}
          {block.extra && (
            <SheetAction
              title="Quitar de hoy"
              text={block.replaces ? `Se borra y «${block.replaces}» vuelve a su lugar.` : "Lo agregaste solo para hoy: se borra de la lista."}
              onClick={onRemove}
            />
          )}
          {!block.extra && (
            <Link href="/ajustes" className="px-1 py-2 text-[13px] text-muted underline">
              ¿Querés cambiarlo para todos los días? Editá tu horario en Ajustes.
            </Link>
          )}
        </div>
      )}
    </Sheet>
  );
}

function SheetAction({ title, text, onClick }: { title: string; text: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex min-h-14 cursor-pointer flex-col items-start gap-0.5 rounded-2xl border border-line px-3.5 py-3 text-left">
      <span className="text-[15px] font-semibold">{title}</span>
      <span className="text-[13px] text-muted">{text}</span>
    </button>
  );
}
