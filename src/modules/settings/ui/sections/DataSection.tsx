"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { daysSince, InvalidBackupError, restoreBackupFromFile } from "@/shared/infrastructure/backup";
import { Button, useToast } from "@/shared/ui";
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
      <p className="text-sm font-medium">{describeLastBackup(lastBackupAt)}</p>
      <p className="text-[13px] text-muted">
        Tus datos viven en este dispositivo. El respaldo es un archivo: guardalo en Drive o mandátelo por WhatsApp.
      </p>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="primary" onClick={exportNow}>
          Exportar respaldo
        </Button>
        <Button onClick={() => fileInput.current?.click()}>Importar respaldo</Button>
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
            Importar <strong>{pending.name}</strong> reemplaza todos los datos actuales de la app. No se puede deshacer.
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
        <label className="flex min-h-11 items-center justify-between gap-2.5 text-sm">
          Recordarme cada semana
          <input
            type="checkbox"
            className="size-5.5 accent-[var(--accent)]"
            checked={settings.backupReminder}
            onChange={(e) => update.mutate((s) => ({ ...s, backupReminder: e.target.checked }))}
          />
        </label>
      )}
    </div>
  );
}
