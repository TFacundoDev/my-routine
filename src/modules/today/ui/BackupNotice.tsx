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
    <section aria-label="Backup notice" className="flex flex-col gap-2 rounded-2xl bg-warn-soft px-3.5 py-3 text-warn-ink">
      <p className="text-sm">
        {backup.daysSinceBackup === null ? (
          "You haven't saved a backup of your data yet."
        ) : (
          <>
            Your last backup was <strong>{backup.daysSinceBackup} days ago</strong>.
          </>
        )}
      </p>
      <div className="flex gap-2">
        <Button variant="primary" onClick={() => downloadBackup.mutate(undefined, { onSuccess: (name) => toast.show({ message: `Backup downloaded: ${name}` }) })}>
          Save a backup
        </Button>
        <Button variant="ghost" className="text-warn-ink" onClick={backup.snooze}>
          Later
        </Button>
      </div>
    </section>
  );
}
