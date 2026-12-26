"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";
import { daysSince, InvalidBackupError, restoreBackupFromFile } from "@/shared/infrastructure/backup";
import { env } from "@/shared/config/env";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { whenSaved } from "@/shared/query/when-saved";
import { Button, Icon, Switch, useConfirm, useToast } from "@/shared/ui";
import { useDownloadBackup, useLastBackupAt } from "../../application/use-backup";
import { useSettings, useUpdateSettings } from "../../application/use-settings";

function describeLastBackup(iso: string | null): string {
  const days = daysSince(iso);
  if (days === null) return t("No backup yet");
  if (days === 0) return t("Last backup: today");
  if (days === 1) return t("Last backup: yesterday");
  return t("Last backup: {days} days ago", { days });
}

export function DataSection() {
  const client = useQueryClient();
  const toast = useToast();
  const confirm = useConfirm();
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  const { data: lastBackupAt = null } = useLastBackupAt();
  const download = useDownloadBackup();
  const fileInput = useRef<HTMLInputElement>(null);

  const exportNow = () => whenSaved(download.mutateAsync(), (name) => toast.show({ message: t("Backup downloaded: {name}", { name }) }));

  const importFile = async (file: File) => {
    const message = t("“{name}” replaces all the data in the app. You can't undo this.", { name: file.name });
    if (!(await confirm({ title: t("Restore this backup?"), message, confirmLabel: t("Replace my data") }))) return;
    try {
      await restoreBackupFromFile(file);
      await client.invalidateQueries();
      toast.show({ message: t("Data restored") });
    } catch (error) {
      toast.show({ message: error instanceof InvalidBackupError ? error.message : t("The backup couldn't be restored.") });
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <section className={cn("flex items-center gap-4 rounded-3xl p-5", lastBackupAt ? "bg-surface" : "bg-warn-soft text-warn-ink")}>
        <Icon name="folder" size={28} className="flex-none" />
        <div className="flex flex-col gap-0.5">
          <h3 className="text-base font-bold">{describeLastBackup(lastBackupAt)}</h3>
          <p className={cn("text-sm", lastBackupAt && "text-muted")}>
            {env.sync.enabled ? t("Your data is already in your account. This is an extra copy in a file.") : t("Your data is only on this device. Keep the file in Drive.")}
          </p>
        </div>
      </section>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="primary" size="lg" onClick={exportNow}>
          {t("Save a copy")}
        </Button>
        <Button size="lg" onClick={() => fileInput.current?.click()}>
          {t("Restore")}
        </Button>
      </div>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        className="hidden"
        aria-label={t("Backup file")}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void importFile(file);
        }}
      />
      {settings && <Switch label={t("Remind me every week")} checked={settings.backupReminder} onChange={(backupReminder) => update.mutate((s) => ({ ...s, backupReminder }))} />}
      <Button variant="link" className="self-start text-muted" onClick={() => update.mutate((s) => ({ ...s, onboarding: "pending" }))}>
        {t("Show the welcome guide again")}
      </Button>
    </div>
  );
}
