import { touch } from "@/shared/domain/entity";
import { LocalTable } from "@/shared/infrastructure/local-table";
import { defaultSettings } from "../domain/defaults";
import { SETTINGS_ID, settingsSchema, type Settings } from "../domain/settings";
import type { SettingsRepository } from "./settings.repository";

export class LocalSettingsRepository implements SettingsRepository {
  private readonly table = new LocalTable<Settings>("settings", settingsSchema);

  async get(): Promise<Settings> {
    const stored = await this.table.get(SETTINGS_ID);
    if (stored) return stored;
    return this.table.put(defaultSettings());
  }

  async save(settings: Settings): Promise<Settings> {
    return this.table.put(touch(settings, {}));
  }
}
