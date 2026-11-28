import { env } from "@/shared/config/env";
import { LocalSettingsRepository } from "./local-settings.repository";
import type { SettingsRepository } from "./settings.repository";

let repository: SettingsRepository | null = null;

/** Punto único donde se elige la implementación según el entorno. */
export function getSettingsRepository(): SettingsRepository {
  if (!repository) {
    switch (env.storageDriver) {
      case "local":
        repository = new LocalSettingsRepository();
        break;
    }
  }
  return repository;
}

export type { SettingsRepository };
