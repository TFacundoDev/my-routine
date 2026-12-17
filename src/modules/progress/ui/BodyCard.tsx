"use client";

import { useMemo, useState } from "react";
import { useSettings, useUpdateSettings, type BodyProfile } from "@/modules/settings";
import { addDays } from "@/shared/lib/dates";
import { cn } from "@/shared/lib/cn";
import { Button, ChipGroup, useToast } from "@/shared/ui";
import { useBodyWeights, useLatestBodyWeight, useSaveBodyWeight } from "../application/use-week";
import { ACTIVITY_LABELS, ageFrom, bmi, bmiCategory, dailyTargets, GOAL_LABELS } from "../domain/body";
import { formatNumber, weightStatus } from "../domain/progress";

const inputClass = "h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm";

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
  const profile = settings?.profile ?? null;
  const [editing, setEditing] = useState(false);
  const [weighing, setWeighing] = useState(false);

  if (!settings) return null;
  const kg = latest?.kg ?? null;
  const weekWeight = weights?.at(-1) ?? null;
  const status = weights ? weightStatus(weights, profile?.goal ?? "gain") : null;
  const targets = profile && kg !== null ? dailyTargets(profile, kg) : null;
  const proteinGoal = settings.goals.proteinGrams;

  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-surface p-4" aria-label="Tu cuerpo">
      {/* Peso de la semana: grande, con lo que significa el cambio y un botón para anotarlo. */}
      <div className="flex flex-col gap-2">
        <div className="flex items-end justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-[13px] text-muted">Tu peso {isCurrent ? "esta semana" : "esa semana"}</span>
            <span className="font-display text-[28px] leading-tight font-bold">
              {weekWeight === null ? <span className="text-muted">–</span> : `${formatNumber(weekWeight)} kg`}
            </span>
          </div>
          {!weighing && (
            <Button variant={weekWeight === null ? "primary" : "secondary"} onClick={() => setWeighing(true)}>
              {weekWeight === null ? "Anotar peso" : "Cambiar"}
            </Button>
          )}
        </div>
        {weighing && (
          <WeightForm
            initial={weekWeight}
            onCancel={() => setWeighing(false)}
            onSave={(value) => {
              saveWeight.mutate({ weekStart, kg: value });
              setWeighing(false);
            }}
          />
        )}
        {status && weekWeight !== null && (
          <p className={cn("rounded-xl p-3 text-[13px]", status.tone === "good" ? "bg-ok-soft text-ok-ink" : status.tone === "warn" ? "bg-warn-soft text-warn-ink" : "bg-bg")}>
            <span className="font-semibold">{status.title}.</span> {status.text}
          </p>
        )}
        {weekWeight === null && !weighing && <p className="text-[13px] text-muted">Una vez por semana, el mismo día y en ayunas.</p>}
      </div>

      <div className="flex flex-col gap-2 border-t border-line-soft pt-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <h3 className="text-[15px] font-semibold">Lo que necesitás por día</h3>
            <p className="text-[13px] text-muted">Calorías y proteína según tu cuerpo y tu objetivo.</p>
          </div>
          {profile && !editing && (
            <Button variant="link" className="whitespace-nowrap" onClick={() => setEditing(true)}>
              Mis datos
            </Button>
          )}
        </div>

        {!profile && !editing ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-bg p-3">
            <span className="text-[13px]">Completá tu altura, edad y objetivo una sola vez.</span>
            <Button variant="primary" onClick={() => setEditing(true)}>
              Completar mis datos
            </Button>
          </div>
        ) : !profile || editing ? (
          <ProfileForm
            initial={profile}
            onSave={(next) => {
              update.mutate((s) => ({ ...s, profile: next }));
              setEditing(false);
            }}
            onCancel={() => setEditing(false)}
          />
        ) : kg === null ? (
          <p className="rounded-xl bg-bg p-3 text-[13px]">Anotá tu peso arriba para calcularlo.</p>
        ) : (
          targets && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <Stat value={`${targets.calories.toLocaleString("es-AR")}`} unit="kcal" label="calorías por día" />
                <Stat value={`${targets.protein}`} unit="g" label="proteína por día" />
              </div>
              <p className="text-[13px] text-muted">
                Tu cuerpo gasta unas {targets.restingCalories.toLocaleString("es-AR")} kcal en reposo y unas {targets.dayCalories.toLocaleString("es-AR")} kcal con tu actividad.
                {profile.goal === "gain" && " Para ganar músculo se suman unas 300."}
                {profile.goal === "lose" && " Para bajar grasa se restan unas 400."}
              </p>
              {targets.protein !== proteinGoal && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-bg p-3">
                  <span className="text-[13px]">Tu meta de proteína en Comida es {proteinGoal} g.</span>
                  <Button
                    variant="accent"
                    onClick={() => {
                      update.mutate((s) => ({ ...s, goals: { ...s.goals, proteinGrams: targets.protein } }));
                      toast.showUndo(`Meta de proteína: ${targets.protein} g`, () => update.mutate((s) => ({ ...s, goals: { ...s.goals, proteinGrams: proteinGoal } })));
                    }}
                  >
                    Usar {targets.protein} g
                  </Button>
                </div>
              )}
              <div className="flex items-baseline justify-between gap-2 border-t border-line-soft pt-2.5">
                <span className="text-sm">
                  <span className="font-semibold">IMC {formatNumber(bmi(kg, profile.heightCm))}</span>
                  <span className="text-muted"> · {bmiCategory(bmi(kg, profile.heightCm))}</span>
                </span>
                <span className="text-xs text-muted">
                  {formatNumber(kg)} kg · {profile.heightCm} cm · {ageFrom(profile.birthYear)} años
                </span>
              </div>
              <p className="-mt-1.5 text-xs text-muted">Son estimaciones para orientarte. El IMC no distingue músculo de grasa.</p>
            </>
          )
        )}
      </div>
    </section>
  );
}

/** Anotar el peso de la semana: entre 30 y 250 kg, con coma o punto. */
function WeightForm({ initial, onSave, onCancel }: { initial: number | null; onSave: (kg: number) => void; onCancel: () => void }) {
  const [value, setValue] = useState(initial === null ? "" : formatNumber(initial));
  const kg = Number(value.replace(",", "."));
  const valid = value.trim() !== "" && kg >= 30 && kg <= 250;
  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSave(Math.round(kg * 10) / 10);
      }}
    >
      <label className="sr-only" htmlFor="body-weight">
        Tu peso en kg
      </label>
      <input
        id="body-weight"
        autoFocus
        inputMode="decimal"
        placeholder="kg"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 font-display text-lg font-bold"
      />
      <Button type="submit" variant="primary" disabled={!valid}>
        Guardar
      </Button>
      <Button onClick={onCancel}>Cancelar</Button>
    </form>
  );
}

function Stat({ value, unit, label }: { value: string; unit: string; label: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-xl bg-bg p-3">
      <span className="font-display text-[26px] font-bold leading-tight">
        {value} <span className="text-[15px] font-medium text-muted">{unit}</span>
      </span>
      <span className="text-[13px] text-muted">{label}</span>
    </div>
  );
}

function ProfileForm({ initial, onSave, onCancel }: { initial: BodyProfile | null; onSave: (profile: BodyProfile) => void; onCancel?: () => void }) {
  const [height, setHeight] = useState(initial ? String(initial.heightCm) : "");
  const [birthYear, setBirthYear] = useState(initial ? String(initial.birthYear) : "");
  const [sex, setSex] = useState<BodyProfile["sex"]>(initial?.sex ?? "male");
  const [activity, setActivity] = useState<BodyProfile["activity"]>(initial?.activity ?? "moderate");
  const [goal, setGoal] = useState<BodyProfile["goal"]>(initial?.goal ?? "gain");

  const heightCm = Number(height);
  const year = Number(birthYear);
  const valid = Number.isInteger(heightCm) && heightCm >= 120 && heightCm <= 230 && Number.isInteger(year) && year >= 1930 && year <= 2015;

  return (
    <form
      className="flex flex-col gap-3 lg:grid lg:grid-cols-2 lg:gap-x-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSave({ heightCm, birthYear: year, sex, activity, goal });
      }}
    >
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-[13px] text-muted">
          Altura (cm)
          <input value={height} onChange={(e) => setHeight(e.target.value)} inputMode="numeric" placeholder="175" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 text-[13px] text-muted">
          Año de nacimiento
          <input value={birthYear} onChange={(e) => setBirthYear(e.target.value)} inputMode="numeric" placeholder="2005" className={inputClass} />
        </label>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-[13px] text-muted">Sexo</span>
        <ChipGroup
          label="Sexo"
          value={sex}
          onChange={setSex}
          options={[
            { value: "male", label: "Hombre" },
            { value: "female", label: "Mujer" },
          ]}
        />
      </div>
      <label className="flex flex-col gap-1 text-[13px] text-muted">
        Cuánto te movés
        <select value={activity} onChange={(e) => setActivity(e.target.value as BodyProfile["activity"])} className={inputClass}>
          {(Object.keys(ACTIVITY_LABELS) as Array<BodyProfile["activity"]>).map((a) => (
            <option key={a} value={a}>
              {ACTIVITY_LABELS[a]}
            </option>
          ))}
        </select>
      </label>
      <div className="flex flex-col gap-1">
        <span className="text-[13px] text-muted">Objetivo</span>
        <ChipGroup
          label="Objetivo"
          value={goal}
          onChange={setGoal}
          options={(Object.keys(GOAL_LABELS) as Array<BodyProfile["goal"]>).map((g) => ({ value: g, label: GOAL_LABELS[g] }))}
        />
      </div>
      <div className="flex gap-2 lg:col-span-2 lg:justify-end">
        <Button type="submit" variant="primary" disabled={!valid} className="flex-1 lg:flex-none lg:px-8">
          Calcular
        </Button>
        {onCancel && <Button onClick={onCancel}>Cancelar</Button>}
      </div>
    </form>
  );
}
