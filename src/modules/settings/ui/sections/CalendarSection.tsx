"use client";

import { Button, Icon, useConfirm } from "@/shared/ui";
import { useSettings, useUpdateSettings } from "../../application/use-settings";
import type { Milestone } from "../../domain/settings";

const inputClass = "h-11 rounded-xl border border-line bg-surface px-2 text-sm text-ink";

export function CalendarSection() {
  const confirm = useConfirm();
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  if (!settings) return null;

  const { semesterEndsOn, milestones } = settings.calendar;
  const writeMilestones = (next: Milestone[]) =>
    update.mutate((s) => ({ ...s, calendar: { ...s.calendar, milestones: next } }));

  return (
    <div className="flex flex-col gap-2.5">
      <label className="flex flex-col gap-1 text-[13px] text-muted">
        Último día del horario de fin de año
        <input
          type="date"
          defaultValue={semesterEndsOn}
          onBlur={(e) => {
            if (e.target.value) update.mutate((s) => ({ ...s, calendar: { ...s.calendar, semesterEndsOn: e.target.value } }));
          }}
          className={inputClass}
        />
      </label>
      <p className="text-[13px] font-medium text-muted">Fechas importantes (aparecen en Hoy)</p>
      {milestones.map((m, i) => (
        <div key={`${m.date}-${i}`} className="grid grid-cols-[132px_minmax(0,1fr)_44px] gap-1.5">
          <input
            type="date"
            aria-label={`Fecha de ${m.label}`}
            defaultValue={m.date}
            onBlur={(e) => e.target.value && writeMilestones(milestones.map((x, j) => (j === i ? { ...x, date: e.target.value } : x)))}
            className={inputClass}
          />
          <input
            aria-label="Qué pasa ese día"
            defaultValue={m.label}
            onBlur={(e) => {
              const label = e.target.value.trim();
              if (label) writeMilestones(milestones.map((x, j) => (j === i ? { ...x, label } : x)));
            }}
            className={`${inputClass} min-w-0`}
          />
          <button
            type="button"
            aria-label={`Quitar ${m.label}`}
            onClick={async () => {
              if (await confirm({ title: `¿Quitar «${m.label}»?`, confirmLabel: "Quitar" })) writeMilestones(milestones.filter((_, j) => j !== i));
            }}
            className="flex size-11 cursor-pointer items-center justify-center rounded-xl border border-line text-muted"
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      ))}
      <Button variant="link" className="self-start" onClick={() => writeMilestones([...milestones, { date: semesterEndsOn, label: "Nueva fecha" }])}>
        + Agregar fecha
      </Button>
    </div>
  );
}
