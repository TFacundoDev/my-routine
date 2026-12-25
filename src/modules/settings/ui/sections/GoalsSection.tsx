"use client";

import { useSettings, useUpdateSettings } from "../../application/use-settings";
import { goalsSchema, type Goals } from "../../domain/settings";

const FIELDS: Array<{ key: keyof Goals; label: string; unit: string; decimal?: boolean }> = [
  { key: "proteinGrams", label: "Protein per day", unit: "g" },
  { key: "englishMinutes", label: "English per day", unit: "min" },
  { key: "restSeconds", label: "Rest between sets", unit: "sec" },
  { key: "runKm", label: "Run", unit: "km", decimal: true },
];

const show = (value: number) => String(value);

export function GoalsSection() {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  if (!settings) return null;

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {FIELDS.map((f) => (
        <label key={f.key} className="flex flex-col gap-1 text-[13px] text-muted">
          {f.label}
          <span className="flex h-12 items-center rounded-xl border border-line bg-surface pr-3 focus-within:border-ink">
            <input
              inputMode={f.decimal ? "decimal" : "numeric"}
              defaultValue={show(settings.goals[f.key])}
              onBlur={(e) => {
                const value = Number(e.target.value.replace(",", "."));
                const next = { ...settings.goals, [f.key]: value };
                if (goalsSchema.safeParse(next).success) update.mutate((s) => ({ ...s, goals: next }));
                else e.target.value = show(settings.goals[f.key]);
              }}
              className="h-full min-w-0 flex-1 bg-transparent px-3 text-base font-semibold text-ink outline-none"
            />
            <span className="text-sm text-muted">{f.unit}</span>
          </span>
        </label>
      ))}
    </div>
  );
}
