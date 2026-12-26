"use client";

import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon, Stepper, TONES, type IconName, type Tone } from "@/shared/ui";
import { useSettings, useUpdateSettings } from "../../application/use-settings";
import { goalsSchema, type Goals } from "../../domain/settings";

const FIELDS: Array<{ key: keyof Goals; title: string; unit: string; tone: Tone; icon: IconName; step: number; min: number; max: number }> = [
  { key: "proteinGrams", title: t("Protein"), unit: t("g a day"), tone: "food", icon: "food", step: 5, min: 40, max: 300 },
  { key: "englishMinutes", title: t("English"), unit: t("min a day"), tone: "accent", icon: "talk", step: 5, min: 5, max: 300 },
  { key: "restSeconds", title: t("Gym rest"), unit: t("sec"), tone: "gym", icon: "gym", step: 15, min: 15, max: 600 },
  { key: "runKm", title: t("Run"), unit: "km", tone: "gym", icon: "run", step: 0.5, min: 0.5, max: 50 },
];

/** Las metas, cada una del color de su sección. Se guardan al tocar − o +. `only`: mostrar solo algunas. */
export function GoalsSection({ only }: { only?: ReadonlyArray<keyof Goals> }) {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  if (!settings) return null;

  const fields = FIELDS.filter((f) => !only || only.includes(f.key));
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {fields.map((f, i) => (
        <section
          key={f.key}
          aria-label={f.title}
          className={cn(
            "flex min-w-0 flex-col gap-1 rounded-3xl pt-4 pb-1",
            TONES[f.tone].soft,
            // Si quedan impares, la última ocupa todo el ancho en vez de dejar un hueco.
            i === fields.length - 1 && fields.length % 2 === 1 && "col-span-2",
          )}
        >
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
