"use client";

import { daysBetween } from "@/shared/lib/dates";
import { useToday } from "@/shared/hooks/use-today";
import { cn } from "@/shared/lib/cn";
import { FieldGroup, Icon, useConfirm } from "@/shared/ui";
import { useSettings, useUpdateSettings } from "../../application/use-settings";
import { padTime, unpadTime, type Milestone } from "../../domain/settings";

const inputClass = "h-11 rounded-xl border border-line bg-surface px-2 text-sm text-ink";

const describeDays = (days: number) => (days === 0 ? "hoy" : days === 1 ? "mañana" : `en ${days} días`);

/** Entregas, finales y otras fechas que aparecen en Hoy, ordenadas; las que ya pasaron, aparte. */
export function CalendarSection() {
  const confirm = useConfirm();
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  const today = useToday();
  if (!settings) return null;

  const { milestones } = settings.calendar;
  const writeMilestones = (next: Milestone[]) => update.mutate((s) => ({ ...s, calendar: { ...s.calendar, milestones: next } }));
  const indexed = milestones.map((m, index) => ({ ...m, index })).sort((a, b) => a.date.localeCompare(b.date) || (a.time ? padTime(a.time) : "99").localeCompare(b.time ? padTime(b.time) : "99"));
  const upcoming = indexed.filter((m) => m.date >= today);
  const past = indexed.filter((m) => m.date < today);

  const row = (m: Milestone & { index: number }, isPast: boolean) => (
    <li key={`${m.date}-${m.index}`} className={cn("flex flex-col gap-1", isPast && "opacity-60")}>
      {/* Celular: el nombre arriba a lo ancho y la fecha y hora abajo. Compu: todo en una fila. */}
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,104px)_44px] gap-1.5 sm:grid-cols-[136px_104px_minmax(0,1fr)_44px]">
        <input
          aria-label="Qué pasa ese día"
          defaultValue={m.label}
          onBlur={(e) => {
            const label = e.target.value.trim();
            if (label && label !== m.label) writeMilestones(milestones.map((x, j) => (j === m.index ? { ...x, label } : x)));
            else e.target.value = m.label;
          }}
          className={`${inputClass} col-span-3 min-w-0 sm:order-3 sm:col-span-1`}
        />
        <input
          type="date"
          aria-label={`Fecha de ${m.label}`}
          defaultValue={m.date}
          onBlur={(e) => e.target.value && e.target.value !== m.date && writeMilestones(milestones.map((x, j) => (j === m.index ? { ...x, date: e.target.value } : x)))}
          className={`${inputClass} min-w-0 sm:order-1`}
        />
        <input
          type="time"
          aria-label={`Hora de ${m.label} (opcional)`}
          defaultValue={m.time ? padTime(m.time) : ""}
          onBlur={(e) => {
            const time = e.target.value ? unpadTime(e.target.value) : undefined;
            if (time === m.time) return;
            writeMilestones(
              milestones.map((x, j) => {
                if (j !== m.index) return x;
                const { time: _old, ...rest } = x;
                return time ? { ...rest, time } : rest;
              }),
            );
          }}
          className={`${inputClass} min-w-0 sm:order-2`}
        />
        <button
          type="button"
          aria-label={`Quitar ${m.label}`}
          onClick={async () => {
            if (await confirm({ title: `¿Quitar «${m.label}»?`, confirmLabel: "Quitar" })) writeMilestones(milestones.filter((_, j) => j !== m.index));
          }}
          className="flex size-11 cursor-pointer items-center justify-center rounded-xl border border-line text-muted hover:bg-surface-muted sm:order-4"
        >
          <Icon name="close" size={16} />
        </button>
      </div>
      {!isPast && (
        <span className="pl-1 text-xs font-semibold text-muted">
          {describeDays(daysBetween(today, m.date))}
          {!m.time && " · la hora es opcional"}
        </span>
      )}
    </li>
  );

  return (
    <div className="flex flex-col gap-5">
      <FieldGroup title="Próximas">
        {upcoming.length === 0 ? (
          <p className="text-sm text-muted">No hay fechas por delante.</p>
        ) : (
          <ul className="flex flex-col gap-4 sm:gap-2.5">{upcoming.map((m) => row(m, false))}</ul>
        )}
        <button
          type="button"
          onClick={() => writeMilestones([...milestones, { date: today, label: "Nueva fecha" }])}
          className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-line text-sm font-semibold text-muted hover:bg-surface-muted"
        >
          <Icon name="plus" size={16} />
          Agregar fecha
        </button>
      </FieldGroup>
      {past.length > 0 && (
        <FieldGroup title="Ya pasaron">
          <ul className="flex flex-col gap-4 sm:gap-2.5">{past.map((m) => row(m, true))}</ul>
        </FieldGroup>
      )}
    </div>
  );
}
