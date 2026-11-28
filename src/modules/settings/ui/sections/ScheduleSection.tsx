"use client";

import { useState } from "react";
import { newId } from "@/shared/lib/id";
import { Button, ChipGroup, Icon, useConfirm } from "@/shared/ui";
import { useSettings, useUpdateSettings } from "../../application/use-settings";
import { CLASS_DAYS, inferBlockKind, SCHEDULE_LABELS, type Block, type ClassSeason, type ScheduleKey } from "../../domain/settings";

type Tab = ScheduleKey | "classes";

const TABS: Array<{ value: Tab; label: string }> = [
  { value: "semester", label: SCHEDULE_LABELS.semester },
  { value: "vacation", label: SCHEDULE_LABELS.vacation },
  { value: "weekend", label: SCHEDULE_LABELS.weekend },
  { value: "classes", label: "Cursada" },
];

const shortDate = (iso: string) => iso.split("-").reverse().slice(0, 2).join("/");
const inputClass = "h-11 rounded-xl border border-line bg-surface px-2 text-sm text-ink";

export function ScheduleSection() {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  const [tab, setTab] = useState<Tab>("semester");

  if (!settings) return null;

  return (
    <div className="flex flex-col gap-2">
      <ChipGroup label="Horario a editar" value={tab} onChange={setTab} options={TABS} columns={2} />
      {tab === "classes" ? (
        <ClassWeekEditor />
      ) : (
        <>
          <p className="text-[13px] text-muted">
            {tab === "weekend"
              ? "Sábados y domingos, salvo los sábados de cursada que tengan bloques."
              : tab === "semester"
                ? `De lunes a viernes hasta el ${shortDate(settings.calendar.semesterEndsOn)}.`
                : `De lunes a viernes desde el ${shortDate(settings.calendar.semesterEndsOn)} en adelante, fuera de la cursada.`}
          </p>
          <BlockListEditor
            key={tab}
            blocks={settings.schedules[tab]}
            onChange={(next) => update.mutate((s) => ({ ...s, schedules: { ...s.schedules, [tab]: next } }))}
          />
        </>
      )}
    </div>
  );
}

/** Horario de cursada: fechas de la temporada y un horario propio por día. */
function ClassWeekEditor() {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  const confirm = useConfirm();
  const [day, setDay] = useState(0);
  const season = settings?.calendar.classSeason ?? null;
  const [startsOn, setStartsOn] = useState(season?.startsOn ?? "");
  const [endsOn, setEndsOn] = useState(season?.endsOn ?? "");

  if (!settings) return null;
  const week = settings.classWeek;
  const blocks = week[day] ?? [];

  const writeSeason = (next: ClassSeason | null) => update.mutate((s) => ({ ...s, calendar: { ...s.calendar, classSeason: next } }));
  const saveDates = (from: string, to: string) => {
    if (from && to && from <= to) writeSeason({ startsOn: from, endsOn: to });
  };
  const writeDay = (index: number, next: Block[]) =>
    update.mutate((s) => ({ ...s, classWeek: s.classWeek.map((b, i) => (i === index ? next : b)) }));

  const copyFrom = async (source: number) => {
    const name = CLASS_DAYS[source] ?? "";
    if (blocks.length > 0 && !(await confirm({ title: `¿Reemplazar ${CLASS_DAYS[day]} con ${name}?`, message: "Se borran los bloques que tiene ahora.", confirmLabel: "Reemplazar" }))) {
      return;
    }
    writeDay(day, (week[source] ?? []).map((b) => ({ ...b, id: newId() })));
  };

  const datesInvalid = Boolean(startsOn && endsOn && startsOn > endsOn);

  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-[13px] text-muted">
        En las fechas de cursada, cada día usa su propio horario. Fuera de esas fechas se usan los otros horarios.
      </p>
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-[13px] text-muted">
          Desde
          <input
            type="date"
            value={startsOn}
            onChange={(e) => {
              setStartsOn(e.target.value);
              saveDates(e.target.value, endsOn);
            }}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-[13px] text-muted">
          Hasta
          <input
            type="date"
            value={endsOn}
            onChange={(e) => {
              setEndsOn(e.target.value);
              saveDates(startsOn, e.target.value);
            }}
            className={inputClass}
          />
        </label>
      </div>
      {datesInvalid && <p className="text-[13px] text-warn-ink">La fecha de fin tiene que ser después del inicio.</p>}
      {!season && !datesInvalid && <p className="text-[13px] text-warn-ink">Sin fechas, este horario todavía no se usa.</p>}
      {season && (
        <Button
          variant="link"
          className="self-start text-muted"
          onClick={async () => {
            if (!(await confirm({ title: "¿Quitar las fechas de cursada?", message: "Los horarios de cada día se guardan para la próxima.", confirmLabel: "Quitar" }))) return;
            setStartsOn("");
            setEndsOn("");
            writeSeason(null);
          }}
        >
          Quitar fechas
        </Button>
      )}

      <ChipGroup
        label="Día de cursada"
        value={day}
        onChange={setDay}
        options={CLASS_DAYS.map((label, i) => ({ value: i, label }))}
      />
      {day === 5 && <p className="text-[13px] text-muted">Si dejás el sábado vacío, ese día usa el horario de Finde.</p>}

      <BlockListEditor key={`classes-${day}`} blocks={blocks} onChange={(next) => writeDay(day, next)} />

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[13px] text-muted">Copiar de:</span>
        {CLASS_DAYS.map((label, i) =>
          i === day || (week[i] ?? []).length === 0 ? null : (
            <Button key={label} className="min-h-9 px-2.5 text-[13px]" onClick={() => copyFrom(i)}>
              {label}
            </Button>
          ),
        )}
        {CLASS_DAYS.every((_, i) => i === day || (week[i] ?? []).length === 0) && (
          <span className="text-[13px] text-muted">todavía no hay otros días cargados.</span>
        )}
      </div>
    </div>
  );
}

/** Lista editable de bloques: hora, nombre y quitar. */
function BlockListEditor({ blocks, onChange }: { blocks: Block[]; onChange: (next: Block[]) => void }) {
  const confirm = useConfirm();
  const patchBlock = (id: string, patch: Partial<Block>) => onChange(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)));

  return (
    <>
      {blocks.length === 0 && <p className="py-1 text-sm text-muted">Sin bloques todavía.</p>}
      {blocks.map((b) => (
        <div key={b.id} className="grid grid-cols-[84px_minmax(0,1fr)_44px] items-center gap-1.5">
          <input
            aria-label={`Hora de ${b.title}`}
            defaultValue={b.time}
            inputMode="numeric"
            onBlur={(e) => {
              const time = e.target.value.trim();
              if (/^\d{1,2}:\d{2}$/.test(time) && time !== b.time) patchBlock(b.id, { time });
              else e.target.value = b.time;
            }}
            className="h-11 rounded-xl border border-line bg-surface px-2 text-sm"
          />
          <input
            aria-label={`Nombre del bloque ${b.title}`}
            defaultValue={b.title}
            onBlur={(e) => {
              const title = e.target.value.trim();
              // Si el nombre ya no corresponde a su tipo (ej. "Gym" → "Estudiar"), el tipo se actualiza.
              const inferred = inferBlockKind(title);
              const kind = inferred ?? (inferBlockKind(b.title) ? "generic" : b.kind);
              if (title && title !== b.title) patchBlock(b.id, { title, kind });
              else e.target.value = b.title;
            }}
            className="h-11 min-w-0 rounded-xl border border-line bg-surface px-2.5 text-sm"
          />
          <button
            type="button"
            aria-label={`Quitar ${b.title}`}
            onClick={async () => {
              if (await confirm({ title: `¿Quitar «${b.title}»?`, confirmLabel: "Quitar" })) onChange(blocks.filter((x) => x.id !== b.id));
            }}
            className="flex size-11 cursor-pointer items-center justify-center rounded-xl border border-line text-muted"
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      ))}
      <Button variant="link" className="self-start" onClick={() => onChange([...blocks, { id: newId(), time: "12:00", title: "Nuevo bloque", kind: "generic" }])}>
        + Agregar bloque
      </Button>
    </>
  );
}
