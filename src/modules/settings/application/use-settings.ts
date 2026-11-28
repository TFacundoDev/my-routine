"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getSettingsRepository } from "../data";
import type { Settings } from "../domain/settings";

export const settingsKeys = {
  all: ["settings"] as const,
};

export function useSettings() {
  return useQuery({
    queryKey: settingsKeys.all,
    queryFn: () => getSettingsRepository().get(),
  });
}

/** Actualiza la configuración aplicando una función sobre la versión actual. */
export function useUpdateSettings() {
  const client = useQueryClient();
  return useMutation({
    // Los cambios de configuración se aplican de a uno para que no se pisen.
    scope: { id: "settings" },
    mutationFn: async (update: (current: Settings) => Settings) => {
      const repo = getSettingsRepository();
      return repo.save(update(await repo.get()));
    },
    // Se muestra el cambio al instante, sin esperar a que se guarde (si falla, se vuelve atrás).
    onMutate: async (update) => {
      await client.cancelQueries({ queryKey: settingsKeys.all });
      const previous = client.getQueryData<Settings>(settingsKeys.all);
      if (previous) client.setQueryData(settingsKeys.all, update(previous));
      return { previous };
    },
    onError: (_error, _update, context) => {
      if (context?.previous) client.setQueryData(settingsKeys.all, context.previous);
    },
    onSuccess: (saved) => client.setQueryData(settingsKeys.all, saved),
  });
}
