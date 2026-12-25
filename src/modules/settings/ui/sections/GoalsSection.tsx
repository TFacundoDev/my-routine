"use client";

import { cn } from "@/shared/lib/cn";
import { Icon, Stepper, TONES, type IconName, type Tone } from "@/shared/ui";
import { useSettings, useUpdateSettings } from "../../application/use-settings";
import { goalsSchema, type Goals } from "../../domain/settings";

const FIELDS: Array<{ key: keyof Goals; title: string; unit: string; tone: Tone; icon: IconName; step: number; min: number; max: number }> = [
  { key: "proteinGrams", title: "Protein", unit: "g a day", tone: "food", icon: "food", step: 5, min: 40, max: 300 },
  { key: "englishMinutes", title: "English", unit: "min a day", tone: "accent", icon: "talk", step: 5, min: 5, max: 300 },
  { key: "restSeconds", title: "Gym rest", unit: "sec", tone: "gym", icon: "gym", step: 15, min: 15, max: 600 },
  { key: "runKm", title: "Run", unit: "km", tone: "gym", icon: "run", step: 0.5, min: 0.5, max: 50 },
];

/** Las metas, cada una del color de su sección. Se guardan al tocar − o +. */
export function GoalsSection() {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  if (!settings) return null;

  return (
    <div className="grid grid-cols-2 gap-2.5">
      {FIELDS.map((f) => (
        <section key={f.key} aria-label={f.title} className={cn("flex min-w-0 flex-col gap-1 rounded-3xl pt-4 pb-1", TONES[f.tone].soft)}>
          <h3 className="flex items-center gap-2 px-4 text-[15px] font-bold">
            <Icon name={f.icon} size={18} />
            {f.title}
          </h3>
          <Stepper
            label={f.unit}
            name={`${f.title}, ${f.unit}`}
            value={settings.goals[f.key]}
            step={f.step}
            min={f.min}
            max={f.max}
            className="bg-transparent"
            onChange={(value) => {
              const goals = { ...settings.goals, [f.key]: f.key === "runKm" ? value : Math.round(value ?? 0) };
              if (value !== null && goalsSchema.safeParse(goals).success) update.mutate((s) => ({ ...s, goals: { ...s.goals, [f.key]: goals[f.key] } }));
            }}
          />
        </section>
      ))}
    </div>
  );
}
