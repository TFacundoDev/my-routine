"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { daysSince, downloadBackup, getLastBackupAt } from "@/shared/infrastructure/backup";
import { readMeta, writeMeta } from "@/shared/infrastructure/meta";
import { todayKey } from "@/shared/lib/dates";
import { useSettings } from "./use-settings";

export const backupKeys = {
  lastBackupAt: ["meta", "lastBackupAt"] as const,
  snoozedOn: ["meta", "backupSnoozedOn"] as const,
};

const REMINDER_AFTER_DAYS = 7;
const SNOOZE_KEY = "backupSnoozedOn";

export function useLastBackupAt() {
  return useQuery({ queryKey: backupKeys.lastBackupAt, queryFn: getLastBackupAt });
}

export function useDownloadBackup() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => downloadBackup(),
    onSuccess: () => client.invalidateQueries({ queryKey: backupKeys.lastBackupAt }),
  });
}

/** Si hay que mostrar el aviso semanal de respaldo hoy, y la acción de posponerlo. */
export function useBackupReminder() {
  const client = useQueryClient();
  const { data: settings } = useSettings();
  const { data: lastBackupAt, isSuccess } = useLastBackupAt();
  const { data: snoozedOn } = useQuery({
    queryKey: backupKeys.snoozedOn,
    queryFn: async () => (await readMeta<string>(SNOOZE_KEY)) ?? null,
  });

  const snooze = useMutation({
    mutationFn: () => writeMeta(SNOOZE_KEY, todayKey()),
    onSuccess: () => client.invalidateQueries({ queryKey: backupKeys.snoozedOn }),
  });

  const days = daysSince(lastBackupAt ?? null);
  const due = days === null || days >= REMINDER_AFTER_DAYS;
  const visible = Boolean(settings?.backupReminder) && isSuccess && due && snoozedOn !== todayKey();

  return { visible, daysSinceBackup: days, snooze: () => snooze.mutate() };
}
