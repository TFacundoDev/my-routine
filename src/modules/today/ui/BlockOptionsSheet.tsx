"use client";

import Link from "next/link";
import { t } from "@/shared/i18n";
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
            <SheetAction title={t("Add it back to today")} text={t("It counts toward your progress again.")} onClick={() => onSkip(false)} />
          ) : block.extra ? null : (
            <>
              <SheetAction title={t("Not today")} text={t("It doesn't count today. Tomorrow it's back as usual.")} onClick={() => onSkip(true)} />
              <SheetAction title={t("Replace it just today")} text={t("Put something else in its place. Tomorrow it's back as usual.")} onClick={onReplace} />
            </>
          )}
          {km !== null && !skipped && <SheetAction title={t("Change the km")} text={t("You logged {km}.", { km: formatKm(km) })} onClick={onEditKm} />}
          {block.extra && (
            <SheetAction
              title={t("Remove from today")}
              text={block.replaces ? t("It's deleted, and “{replaces}” comes back.", { replaces: block.replaces }) : t("You added it just for today: it's removed from the list.")}
              onClick={onRemove}
            />
          )}
          {!block.extra && (
            <Link href="/ajustes" className="px-1 py-2 text-[13px] text-muted underline">
              {t("Want to change it for every day? Edit your schedule in Settings.")}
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
