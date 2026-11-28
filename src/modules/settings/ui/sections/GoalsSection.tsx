"use client";

import { useSettings, useUpdateSettings } from "../../application/use-settings";
import { goalsSchema, type Goals } from "../../domain/settings";

const FIELDS: Array<{ key: keyof Goals; label: string; decimal?: boolean }> = [
  { key: "proteinGrams", label: "Proteína por día (g)" },
  { key: "englishMinutes", label: "Inglés por día (min)" },
  { key: "restSeconds", label: "Descanso en el gym (seg)" },
  { key: "runKm", label: "Correr el sábado (km)", decimal: true },
];

export function GoalsSection() {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  if (!settings) return null;

  return (
    <div className="grid grid-cols-2 gap-2">
      {FIELDS.map((f) => (
        <label key={f.key} className="flex flex-col gap-1 text-[13px] text-muted">
          {f.label}
          <input
            inputMode={f.decimal ? "decimal" : "numeric"}
            defaultValue={String(settings.goals[f.key]).replace(".", ",")}
            onBlur={(e) => {
              const value = Number(e.target.value.replace(",", "."));
              const next = { ...settings.goals, [f.key]: value };
              if (goalsSchema.safeParse(next).success) update.mutate((s) => ({ ...s, goals: next }));
              else e.target.value = String(settings.goals[f.key]).replace(".", ",");
            }}
            className="h-11 rounded-xl border border-line bg-surface px-2.5 text-[15px] text-ink"
          />
        </label>
      ))}
    </div>
  );
}
