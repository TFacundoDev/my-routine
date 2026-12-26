"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useSettings, useUpdateSettings, type BodyProfile } from "@/modules/settings";
import { LOCALE, t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { addDays } from "@/shared/lib/dates";
import { Button, ChipGroup, Icon, IconTile, Sheet, SheetActions, Stepper, useToast } from "@/shared/ui";
import { useBodyWeights, useLatestBodyWeight, useSaveBodyWeight } from "../application/use-week";
import { ACTIVITY_LABELS, bmi, bmiCategory, dailyTargets, GOAL_LABELS } from "../domain/body";
import { formatNumber, weightStatus } from "../domain/progress";
import { Trend } from "./Trend";

interface BodyCardProps {
  /** Semana elegida en Progreso: el peso que se ve y se anota es el de esa semana. */
  weekStart: string;
  isCurrent: boolean;
}

/** Tu cuerpo: el peso de la semana y, con tus datos, cuánto comer por día. */
export function BodyCard({ weekStart, isCurrent }: BodyCardProps) {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  const toast = useToast();
  const { data: latest } = useLatestBodyWeight();
  const lastFour = useMemo(() => [-3, -2, -1, 0].map((n) => addDays(weekStart, n * 7)), [weekStart]);
  const { data: weights } = useBodyWeights(lastFour);
  const saveWeight = useSaveBodyWeight();
  const [sheet, setSheet] = useState<"weight" | "profile" | null>(null);

  if (!settings) return null;
  const profile = settings.profile ?? null;
  const kg = latest?.kg ?? null;
  const weekWeight = weights?.at(-1) ?? null;
  const status = weights && weekWeight !== null ? weightStatus(weights, profile?.goal ?? "gain") : null;
  const targets = profile && kg !== null ? dailyTargets(profile, kg) : null;
  const proteinGoal = settings.goals.proteinGrams;

  return (
    <section className="flex flex-col gap-4 rounded-3xl bg-surface p-5" aria-label={t("Your body")}>
      <div className="flex items-center gap-3">
        <IconTile icon="user" tone="accent" />
        <h2 className="min-w-0 flex-1 font-display text-xl font-bold">{t("Your body")}</h2>
        {profile && (
          <button
            type="button"
            aria-label={t("Edit my details")}
            title={t("Edit my details")}
            onClick={() => setSheet("profile")}
            className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-full bg-bg text-muted transition-transform active:scale-90"
          >
            <Icon name="edit" size={18} />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => setSheet("weight")}
        aria-label={weekWeight === null ? t("Log your weight") : t("Weight: {kg} kg. Change it", { kg: formatNumber(weekWeight) })}
        className="flex min-h-20 cursor-pointer items-center gap-4 rounded-2xl bg-bg p-4 text-left transition-transform active:scale-[0.98]"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className={cn("font-display text-[32px] leading-tight font-bold", weekWeight === null && "text-accent")}>
            {weekWeight === null ? t("Log weight") : `${formatNumber(weekWeight)} kg`}
          </span>
          <span className="text-[13px] text-muted">{isCurrent ? t("This week") : t("That week")}</span>
        </span>
        {weights && <Trend values={weights} tone="accent" className="h-12" />}
      </button>
      {status && (
        <p className={cn("rounded-2xl p-3.5 text-sm", status.tone === "good" ? "bg-ok-soft text-ok-ink" : status.tone === "warn" ? "bg-warn-soft text-warn-ink" : "bg-bg")}>
          <span className="font-bold">{status.title}.</span> {status.text}
        </p>
      )}

      {!profile ? (
        <button
          type="button"
          onClick={() => setSheet("profile")}
          className="flex min-h-15 cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-food p-3 text-left text-[15px] font-semibold text-food transition-transform active:scale-[0.98]"
        >
          <Icon name="food" size={22} className="flex-none" />
          {t("Find out how much to eat each day")}
        </button>
      ) : (
        targets &&
        kg !== null && (
          <div className="flex flex-col gap-2">
            <h3 className="text-[15px] font-semibold">{t("What to eat each day")}</h3>
            <div className="grid grid-cols-2 gap-2">
              <Target value={targets.calories.toLocaleString(LOCALE)} unit="kcal" label={t("calories")} />
              <Target value={`${targets.protein}`} unit="g" label={t("protein")} />
            </div>
            {targets.protein !== proteinGoal && (
              <Button
                onClick={() => {
                  update.mutate((s) => ({ ...s, goals: { ...s.goals, proteinGrams: targets.protein } }));
                  toast.showUndo(t("Protein goal: {grams} g", { grams: targets.protein }), () =>
                    update.mutate((s) => ({ ...s, goals: { ...s.goals, proteinGrams: proteinGoal } })),
                  );
                }}
              >
                {t("Use {grams} g as my goal (now {current} g)", { grams: targets.protein, current: proteinGoal })}
              </Button>
            )}
            <p className="text-[13px] text-muted">
              {t("An estimate for your goal: {goal}. BMI {bmi}, {category}.", {
                goal: GOAL_LABELS[profile.goal].toLowerCase(),
                bmi: formatNumber(bmi(kg, profile.heightCm)),
                category: bmiCategory(bmi(kg, profile.heightCm)).toLowerCase(),
              })}
            </p>
          </div>
        )
      )}

      <Sheet open={sheet === "weight"} onClose={() => setSheet(null)} title={t("Your weight")} focusField={false}>
        <WeightForm
          key={weekStart}
          initial={weekWeight ?? kg ?? 70}
          onSave={(value) => {
            saveWeight.mutate({ weekStart, kg: value });
            setSheet(null);
          }}
        />
      </Sheet>
      <Sheet open={sheet === "profile"} onClose={() => setSheet(null)} title={t("My details")} focusField={false}>
        <ProfileForm
          initial={profile}
          onSave={(next) => {
            update.mutate((s) => ({ ...s, profile: next }));
            setSheet(null);
          }}
        />
      </Sheet>
    </section>
  );
}

function Target({ value, unit, label }: { value: string; unit: string; label: string }) {
  return (
    <div className="flex flex-col rounded-2xl bg-food-soft p-3.5 text-food-ink">
      <span className="font-display text-2xl leading-tight font-bold">
        {value} <span className="text-[15px] font-semibold">{unit}</span>
      </span>
      <span className="text-[13px]">{label}</span>
    </div>
  );
}

/** Anotar el peso de la semana: arranca en el último, así casi siempre alcanza con − y +. */
function WeightForm({ initial, onSave }: { initial: number; onSave: (kg: number) => void }) {
  const [kg, setKg] = useState<number | null>(initial);
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (kg !== null) onSave(Math.round(kg * 10) / 10);
      }}
    >
      <Stepper label="kg" name={t("Your weight in kg")} value={kg} step={0.1} min={30} max={250} format={formatNumber} onChange={setKg} />
      <p className="text-[13px] text-muted">{t("Once a week, on the same day, before breakfast.")}</p>
      <SheetActions disabled={kg === null} />
    </form>
  );
}

const ACTIVITIES = (Object.keys(ACTIVITY_LABELS) as Array<BodyProfile["activity"]>).map((value) => {
  const [label = "", hint = ""] = ACTIVITY_LABELS[value].split(": ");
  return { value, label, hint };
});

function ProfileForm({ initial, onSave }: { initial: BodyProfile | null; onSave: (profile: BodyProfile) => void }) {
  const [height, setHeight] = useState<number | null>(initial?.heightCm ?? 170);
  const [birthYear, setBirthYear] = useState<number | null>(initial?.birthYear ?? 2000);
  const [sex, setSex] = useState<BodyProfile["sex"]>(initial?.sex ?? "male");
  const [activity, setActivity] = useState<BodyProfile["activity"]>(initial?.activity ?? "moderate");
  const [goal, setGoal] = useState<BodyProfile["goal"]>(initial?.goal ?? "gain");
  const valid = height !== null && birthYear !== null;

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSave({ heightCm: Math.round(height), birthYear: Math.round(birthYear), sex, activity, goal });
      }}
    >
      <div className="grid grid-cols-2 gap-2">
        <Stepper label={t("cm tall")} name={t("Height in cm")} value={height} step={1} min={120} max={230} onChange={setHeight} />
        <Stepper label={t("birth year")} name={t("Year of birth")} value={birthYear} step={1} min={1930} max={2015} onChange={setBirthYear} />
      </div>
      <Field title={t("Goal")}>
        <ChipGroup
          label={t("Goal")}
          value={goal}
          onChange={setGoal}
          options={(Object.keys(GOAL_LABELS) as Array<BodyProfile["goal"]>).map((g) => ({ value: g, label: GOAL_LABELS[g] }))}
        />
      </Field>
      <Field title={t("Activity")} hint={ACTIVITIES.find((a) => a.value === activity)?.hint}>
        <ChipGroup label={t("Activity")} compact value={activity} onChange={setActivity} options={ACTIVITIES} />
      </Field>
      <Field title={t("Sex")}>
        <ChipGroup
          label={t("Sex")}
          value={sex}
          onChange={setSex}
          options={[
            { value: "male", label: t("Male") },
            { value: "female", label: t("Female") },
          ]}
        />
      </Field>
      <SheetActions disabled={!valid} />
    </form>
  );
}

function Field({ title, hint, children }: { title: string; hint?: string | undefined; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[15px] font-semibold">{title}</span>
      {children}
      {hint && <span className="text-[13px] text-muted first-letter:uppercase">{hint}</span>}
    </div>
  );
}
