"use client";

import { useState } from "react";
import { newId } from "@/shared/lib/id";
import { Button, ChipGroup, Icon, useConfirm } from "@/shared/ui";
import { useSettings, useUpdateSettings } from "../../application/use-settings";
import { SCHEDULE_LABELS, type Block, type ScheduleKey } from "../../domain/settings";

const KEYS: ScheduleKey[] = ["semester", "vacation", "weekend"];

export function ScheduleSection() {
  const confirm = useConfirm();
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  const [key, setKey] = useState<ScheduleKey>("semester");

  if (!settings) return null;
  const blocks = settings.schedules[key];

  const writeBlocks = (next: Block[]) =>
    update.mutate((s) => ({ ...s, schedules: { ...s.schedules, [key]: next } }));

  const patchBlock = (id: string, patch: Partial<Block>) =>
    writeBlocks(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)));

  return (
    <div className="flex flex-col gap-2">
      <p className="text-[13px] text-muted">
        De lunes a viernes se usa Semestre hasta el {settings.calendar.semesterEndsOn.split("-").reverse().slice(0, 2).join("/")} y después Vacaciones.
      </p>
      <ChipGroup
        label="Horario a editar"
        value={key}
        onChange={setKey}
        options={KEYS.map((k) => ({ value: k, label: SCHEDULE_LABELS[k] }))}
      />
      {blocks.map((b) => (
        <div key={`${key}-${b.id}`} className="grid grid-cols-[84px_minmax(0,1fr)_44px] items-center gap-1.5">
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
              if (title && title !== b.title) patchBlock(b.id, { title });
              else e.target.value = b.title;
            }}
            className="h-11 min-w-0 rounded-xl border border-line bg-surface px-2.5 text-sm"
          />
          <button
            type="button"
            aria-label={`Quitar ${b.title}`}
            onClick={async () => {
              if (await confirm({ title: `¿Quitar «${b.title}»?`, confirmLabel: "Quitar" })) writeBlocks(blocks.filter((x) => x.id !== b.id));
            }}
            className="flex size-11 cursor-pointer items-center justify-center rounded-xl border border-line text-muted"
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      ))}
      <Button
        variant="link"
        className="self-start"
        onClick={() => writeBlocks([...blocks, { id: newId(), time: "12:00", title: "Nuevo bloque", kind: "generic" }])}
      >
        + Agregar bloque
      </Button>
    </div>
  );
}
