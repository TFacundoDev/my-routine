"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { daysSince, InvalidBackupError, restoreBackupFromFile } from "@/shared/infrastructure/backup";
import { env } from "@/shared/config/env";
import { Button, Switch, useToast } from "@/shared/ui";
import { useDownloadBackup, useLastBackupAt } from "../../application/use-backup";
import { useSettings, useUpdateSettings } from "../../application/use-settings";

function describeLastBackup(iso: string | null): string {
  const days = daysSince(iso);
  if (days === null) return "No backup yet";
  if (days === 0) return "Last backup: today";
  if (days === 1) return "Last backup: yesterday";
  return `Last backup: ${days} days ago`;
}

export function DataSection() {
  const client = useQueryClient();
  const toast = useToast();
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  const { data: lastBackupAt = null } = useLastBackupAt();
  const download = useDownloadBackup();
  const fileInput = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<File | null>(null);

  const exportNow = async () => {
    const name = await download.mutateAsync();
    toast.show({ message: `Backup downloaded: ${name}` });
  };

  const confirmImport = async () => {
    if (!pending) return;
    try {
      await restoreBackupFromFile(pending);
      await client.invalidateQueries();
      toast.show({ message: "Data restored" });
    } catch (error) {
      toast.show({ message: error instanceof InvalidBackupError ? error.message : "The backup couldn't be restored." });
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div className={`flex flex-col gap-0.5 rounded-xl px-3 py-2.5 ${lastBackupAt ? "bg-surface-muted" : "bg-warn-soft text-warn-ink"}`}>
        <p className="text-sm font-semibold">{describeLastBackup(lastBackupAt)}</p>
        <p className="text-[13px] opacity-80">
          {env.sync.enabled
            ? "Your data is saved in your account. A backup is an extra copy in a file."
            : "Your data is on this device. Save the file to Drive or send it to yourself."}
        </p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Button variant="primary" onClick={exportNow}>
          Save a backup
        </Button>
        <Button onClick={() => fileInput.current?.click()}>Restore a backup</Button>
      </div>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        className="hidden"
        aria-label="Backup file"
        onChange={(e) => {
          setPending(e.target.files?.[0] ?? null);
          e.target.value = "";
        }}
      />
      {pending && (
        <div role="alertdialog" aria-label="Confirm import" className="flex flex-col gap-2 rounded-xl bg-warn-soft p-3 text-warn-ink">
          <p className="text-sm">
            Restoring <strong>{pending.name}</strong> replaces all the data in the app. You can&apos;t undo this.
          </p>
          <div className="flex gap-2">
            <Button variant="primary" onClick={confirmImport}>
              Replace my data
            </Button>
            <Button variant="ghost" onClick={() => setPending(null)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
      {settings && (
        <Switch
          label="Remind me every week"
          checked={settings.backupReminder}
          onChange={(backupReminder) => update.mutate((s) => ({ ...s, backupReminder }))}
        />
      )}
      <Button variant="link" className="self-start" onClick={() => update.mutate((s) => ({ ...s, onboarding: "pending" }))}>
        Show the welcome guide again
      </Button>
    </div>
  );
}
