"use client";

import { ChipGroup } from "@/shared/ui";
import { useSettings, useUpdateSettings } from "../../application/use-settings";
import type { Theme } from "../../domain/settings";

const OPTIONS: Array<{ value: Theme; label: string }> = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Oscuro" },
  { value: "auto", label: "Automático" },
];

export function AppearanceSection() {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  if (!settings) return null;
  return (
    <ChipGroup
      label="Tema"
      value={settings.theme}
      options={OPTIONS}
      onChange={(theme) => update.mutate((s) => ({ ...s, theme }))}
    />
  );
}
