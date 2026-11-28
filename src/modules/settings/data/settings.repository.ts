import type { Settings } from "../domain/settings";

/** Contrato de persistencia de la configuración. La UI y los hooks solo conocen esto. */
export interface SettingsRepository {
  get(): Promise<Settings>;
  save(settings: Settings): Promise<Settings>;
}
