"use client";

import { useBackupReminder, useDownloadBackup } from "@/modules/settings";
import { Button, useToast } from "@/shared/ui";

/** Aviso semanal para guardar un respaldo; se puede posponer. */
export function BackupNotice() {
  const backup = useBackupReminder();
  const downloadBackup = useDownloadBackup();
  const toast = useToast();
  if (!backup.visible) return null;
  return (
    <section aria-label="Aviso de respaldo" className="flex flex-col gap-2 rounded-2xl bg-warn-soft px-3.5 py-3 text-warn-ink">
      <p className="text-sm">
        {backup.daysSinceBackup === null ? (
          "Todavía no guardaste ningún respaldo de tus datos."
        ) : (
          <>
            <strong>Hace {backup.daysSinceBackup} días</strong> que no guardás un respaldo.
          </>
        )}
      </p>
      <div className="flex gap-2">
        <Button variant="primary" onClick={() => downloadBackup.mutate(undefined, { onSuccess: (name) => toast.show({ message: `Respaldo descargado: ${name}` }) })}>
          Guardar respaldo
        </Button>
        <Button variant="ghost" className="text-warn-ink" onClick={backup.snooze}>
          Después
        </Button>
      </div>
    </section>
  );
}
