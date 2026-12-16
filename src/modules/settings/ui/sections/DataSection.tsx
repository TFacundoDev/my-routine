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
  if (days === null) return "Todavía no hiciste ningún respaldo";
  if (days === 0) return "Último respaldo: hoy";
  if (days === 1) return "Último respaldo: ayer";
  return `Último respaldo: hace ${days} días`;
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
    toast.show({ message: `Respaldo descargado: ${name}` });
  };

  const confirmImport = async () => {
    if (!pending) return;
    try {
      await restoreBackupFromFile(pending);
      await client.invalidateQueries();
      toast.show({ message: "Datos restaurados" });
    } catch (error) {
      toast.show({ message: error instanceof InvalidBackupError ? error.message : "No se pudo restaurar el respaldo." });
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
            ? "Tus datos se guardan en tu cuenta. El respaldo es una copia extra en un archivo."
            : "Tus datos están en este dispositivo. Guardá el archivo en Drive o mandátelo por WhatsApp."}
        </p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Button variant="primary" onClick={exportNow}>
          Guardar respaldo
        </Button>
        <Button onClick={() => fileInput.current?.click()}>Restaurar respaldo</Button>
      </div>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        className="hidden"
        aria-label="Archivo de respaldo"
        onChange={(e) => {
          setPending(e.target.files?.[0] ?? null);
          e.target.value = "";
        }}
      />
      {pending && (
        <div role="alertdialog" aria-label="Confirmar importación" className="flex flex-col gap-2 rounded-xl bg-warn-soft p-3 text-warn-ink">
          <p className="text-sm">
            Restaurar <strong>{pending.name}</strong> reemplaza todos los datos actuales de la app. No se puede deshacer.
          </p>
          <div className="flex gap-2">
            <Button variant="primary" onClick={confirmImport}>
              Reemplazar mis datos
            </Button>
            <Button variant="ghost" onClick={() => setPending(null)}>
              Cancelar
            </Button>
          </div>
        </div>
      )}
      {settings && (
        <Switch
          label="Recordarme cada semana"
          checked={settings.backupReminder}
          onChange={(backupReminder) => update.mutate((s) => ({ ...s, backupReminder }))}
        />
      )}
      <Button variant="link" className="self-start" onClick={() => update.mutate((s) => ({ ...s, onboarding: "pending" }))}>
        Volver a ver la guía de primer uso
      </Button>
    </div>
  );
}
