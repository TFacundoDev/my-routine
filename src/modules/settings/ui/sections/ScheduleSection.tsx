"use client";

import { useState } from "react";
import { cn } from "@/shared/lib/cn";
import { newId } from "@/shared/lib/id";
import { Button, ChipGroup, HeroInput, Icon, useConfirm } from "@/shared/ui";
import { useSettings, useUpdateSettings } from "../../application/use-settings";
import { CLASS_DAYS, currentStage, emptyWeek, stageBlocks, type Block, type Stage } from "../../domain/settings";
import { BlockList } from "./BlockList";

const WEEKEND = "weekend";
const copyBlocks = (blocks: Block[]) => blocks.map((b) => ({ ...b, id: newId() }));

/** Tus horarios: arriba se elige cuál (las etapas y el fin de semana) y abajo están sus bloques. */
export function ScheduleSection() {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [created, setCreated] = useState<string | null>(null);
  if (!settings) return null;

  const active = currentStage(settings);
  const weekend = selectedId === WEEKEND;
  const stage = settings.stages.find((s) => s.id === selectedId) ?? active;

  const addStage = () => {
    const id = newId();
    update.mutate((s) => ({ ...s, stages: [...s.stages, { id, name: "New stage", perDay: false, blocks: copyBlocks(stageBlocks(active, 0)), week: emptyWeek() }] }));
    setSelectedId(id);
    setCreated(id);
  };

  const pill = (id: string, label: string, inUse: boolean) => {
    const selected = weekend ? id === WEEKEND : id === stage.id;
    return (
      <button
        key={id}
        type="button"
        aria-pressed={selected}
        onClick={() => setSelectedId(id)}
        className={cn(
          "flex min-h-11 max-w-full cursor-pointer items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold transition-[background-color,transform] active:scale-95",
          selected ? "bg-accent text-bg" : "bg-surface text-ink",
        )}
      >
        {inUse && <Icon name="check" size={16} strokeWidth={3} className="flex-none" />}
        <span className="truncate">{label}</span>
        {inUse && <span className="sr-only">(in use)</span>}
      </button>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="Schedule to edit" className="flex flex-wrap gap-2">
        {settings.stages.map((s) => pill(s.id, s.name, s.id === active.id))}
        {pill(WEEKEND, "Weekend", false)}
        <button
          type="button"
          aria-label="New stage"
          title="New stage"
          onClick={addStage}
          className="flex size-11 cursor-pointer items-center justify-center rounded-full border-2 border-dashed border-line text-muted"
        >
          <Icon name="plus" size={18} strokeWidth={2.5} />
        </button>
      </div>
      {weekend ? (
        <BlockList key={WEEKEND} blocks={settings.schedules.weekend} onChange={(next) => update.mutate((s) => ({ ...s, schedules: { ...s.schedules, weekend: next } }))} />
      ) : (
        <StageEditor
          key={stage.id}
          stage={stage}
          isActive={stage.id === active.id}
          isNew={stage.id === created}
          canDelete={settings.stages.length > 1}
          onDeleted={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}

interface StageEditorProps {
  stage: Stage;
  isActive: boolean;
  isNew: boolean;
  canDelete: boolean;
  onDeleted: () => void;
}

/** Una etapa: su nombre, si es la que se usa ahora, y sus bloques (los mismos de lunes a viernes, o uno por día). */
function StageEditor({ stage, isActive, isNew, canDelete, onDeleted }: StageEditorProps) {
  const update = useUpdateSettings();
  const confirm = useConfirm();
  const [name, setName] = useState(stage.name);
  const [day, setDay] = useState(0);
  const dayBlocks = stage.week[day] ?? [];
  const write = (patch: Partial<Stage>) => update.mutate((s) => ({ ...s, stages: s.stages.map((x) => (x.id === stage.id ? { ...x, ...patch } : x)) }));
  const writeDay = (index: number, next: Block[]) => write({ week: stage.week.map((b, i) => (i === index ? next : b)) });

  const setPerDay = (perDay: boolean) => {
    // La primera vez que pasa a un horario por día, cada día arranca con el horario que ya tenía.
    const fill = perDay && stage.week.every((d) => d.length === 0);
    write({ perDay, week: fill ? stage.week.map((d, i) => (i < 5 ? copyBlocks(stage.blocks) : d)) : stage.week });
  };
  const copyFrom = async (source: number) => {
    const title = `Replace ${CLASS_DAYS[day]} with ${CLASS_DAYS[source]}?`;
    if (dayBlocks.length > 0 && !(await confirm({ title, message: "Its current blocks will be deleted.", confirmLabel: "Replace" }))) return;
    writeDay(day, copyBlocks(stage.week[source] ?? []));
  };
  const remove = async () => {
    if (!(await confirm({ title: `Delete the stage “${stage.name}”?`, message: "Its schedule will be deleted.", confirmLabel: "Delete" }))) return;
    update.mutate((s) => {
      const stages = s.stages.filter((x) => x.id !== stage.id);
      return { ...s, stages, activeStageId: s.activeStageId === stage.id ? (stages[0]?.id ?? s.activeStageId) : s.activeStageId };
    });
    onDeleted();
  };

  return (
    <>
      <HeroInput
        label="Stage name"
        tone="accent"
        value={name}
        onChange={setName}
        autoFocus={isNew}
        onBlur={() => {
          const next = name.trim();
          if (next && next !== stage.name) write({ name: next });
          else setName(stage.name);
        }}
      />
      {!isActive && (
        <Button variant="primary" size="lg" onClick={() => update.mutate((s) => ({ ...s, activeStageId: stage.id }))}>
          Use this stage now
        </Button>
      )}
      <ChipGroup
        label="Schedule type"
        value={stage.perDay ? "perDay" : "same"}
        onChange={(v) => setPerDay(v === "perDay")}
        options={[
          { value: "same", label: "Same every day" },
          { value: "perDay", label: "One per day" },
        ]}
      />
      {stage.perDay ? (
        <>
          <ChipGroup label="Day" value={day} onChange={setDay} options={CLASS_DAYS.map((label, i) => ({ value: i, label }))} />
          {day === 5 && dayBlocks.length === 0 && <p className="text-sm text-muted">Empty: it uses the Weekend schedule.</p>}
          <BlockList key={day} blocks={dayBlocks} onChange={(next) => writeDay(day, next)} />
          {CLASS_DAYS.some((_, i) => i !== day && (stage.week[i] ?? []).length > 0) && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-sm text-muted">Copy from</span>
              {CLASS_DAYS.map((label, i) =>
                i === day || (stage.week[i] ?? []).length === 0 ? null : (
                  <Button key={label} onClick={() => void copyFrom(i)}>
                    {label}
                  </Button>
                ),
              )}
            </div>
          )}
        </>
      ) : (
        <BlockList blocks={stage.blocks} onChange={(next) => write({ blocks: next })} />
      )}
      {canDelete && (
        <Button variant="link" className="self-start text-muted" onClick={() => void remove()}>
          <Icon name="trash" size={16} />
          Delete this stage
        </Button>
      )}
    </>
  );
}
