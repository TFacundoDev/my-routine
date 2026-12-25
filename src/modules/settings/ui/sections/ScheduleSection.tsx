"use client";

import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { rectSwappingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState } from "react";
import { cn } from "@/shared/lib/cn";
import { newId } from "@/shared/lib/id";
import { Button, ChipGroup, FieldGroup, Icon, Sheet, useConfirm } from "@/shared/ui";
import { useSettings, useUpdateSettings } from "../../application/use-settings";
import {
  BLOCK_ACTIONS,
  CLASS_DAYS,
  currentStage,
  emptyWeek,
  inferBlockKind,
  inferMealSlot,
  isValidEnd,
  MEAL_SLOTS,
  nextBlockTime,
  padTime,
  resolveEnds,
  sortBlocks,
  stageBlocks,
  swapBlockTimes,
  unpadTime,
  type Block,
  type BlockKind,
  type MealSlot,
  type Stage,
} from "../../domain/settings";

type Tab = "stages" | "weekend";

const TABS: Array<{ value: Tab; label: string }> = [
  { value: "stages", label: "Stages" },
  { value: "weekend", label: "Weekend" },
];

/** Acciones que se pueden asignar a un bloque, con lo que hacen en Hoy. */
const ACTIONS = BLOCK_ACTIONS;
const MEALS = MEAL_SLOTS;

/** Texto corto de la acción para mostrar en la fila del bloque. */
const actionShort = (b: Block) => (b.kind === "meal" && b.meal ? (MEALS.find((m) => m.value === b.meal)?.label ?? "Meal") : (ACTIONS.find((a) => a.value === b.kind)?.short ?? ""));

/** Cambia la acción de un bloque. Al pasar a comida, sugiere cuál según el nombre (o almuerzo). */
function withAction(b: Block, kind: BlockKind, meal?: MealSlot): Block {
  const { meal: _old, ...rest } = b;
  if (kind !== "meal") return { ...rest, kind };
  return { ...rest, kind, meal: meal ?? b.meal ?? inferMealSlot(b.title) ?? "lunch" };
}

const inputClass = "h-11 rounded-xl border border-line bg-surface px-2 text-sm text-ink";
const copyBlocks = (blocks: Block[]) => blocks.map((b) => ({ ...b, id: newId() }));

export function ScheduleSection() {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  const [tab, setTab] = useState<Tab>("stages");

  if (!settings) return null;

  return (
    <div className="flex flex-col gap-2">
      <ChipGroup label="Schedule to edit" value={tab} onChange={setTab} options={TABS} className="mb-2" />
      {tab === "stages" ? (
        <StagesEditor />
      ) : (
        <>
          <BlockListEditor
            key="weekend"
            blocks={settings.schedules.weekend}
            onChange={(next) =>
              update.mutate((s) => ({
                ...s,
                schedules: { ...s.schedules, weekend: next },
              }))
            }
          />
        </>
      )}
    </div>
  );
}

/** Las etapas: cuál está activa, y el horario de cada una. */
function StagesEditor() {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  const confirm = useConfirm();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [nameFocusId, setNameFocusId] = useState<string | null>(null);
  const [day, setDay] = useState(0);

  if (!settings) return null;
  const active = currentStage(settings);
  const stage = settings.stages.find((s) => s.id === selectedId) ?? active;

  const writeStage = (patch: Partial<Stage>) =>
    update.mutate((s) => ({
      ...s,
      stages: s.stages.map((x) => (x.id === stage.id ? { ...x, ...patch } : x)),
    }));

  const addStage = () => {
    const id = newId();
    const base = stageBlocks(active, 0);
    update.mutate((s) => ({
      ...s,
      stages: [
        ...s.stages,
        {
          id,
          name: "New stage",
          perDay: false,
          blocks: copyBlocks(base),
          week: emptyWeek(),
        },
      ],
    }));
    setSelectedId(id);
    setNameFocusId(id);
  };

  const removeStage = async () => {
    if (
      !(await confirm({
        title: `Delete the stage “${stage.name}”?`,
        message: "Its schedule will be deleted.",
        confirmLabel: "Delete",
      }))
    )
      return;
    update.mutate((s) => {
      const stages = s.stages.filter((x) => x.id !== stage.id);
      return {
        ...s,
        stages,
        activeStageId: s.activeStageId === stage.id ? (stages[0]?.id ?? s.activeStageId) : s.activeStageId,
      };
    });
    setSelectedId(null);
  };

  const setPerDay = (perDay: boolean) => {
    // La primera vez que pasa a un horario por día, cada día arranca con el horario que ya tenía.
    const fill = perDay && stage.week.every((d) => d.length === 0);
    writeStage({
      perDay,
      week: fill ? stage.week.map((d, i) => (i < 5 ? copyBlocks(stage.blocks) : d)) : stage.week,
    });
  };

  const writeDay = (index: number, next: Block[]) => writeStage({ week: stage.week.map((b, i) => (i === index ? next : b)) });
  const dayBlocks = stage.week[day] ?? [];
  const copyFrom = async (source: number) => {
    if (
      dayBlocks.length > 0 &&
      !(await confirm({
        title: `Replace ${CLASS_DAYS[day]} with ${CLASS_DAYS[source]}?`,
        message: "Its current blocks will be deleted.",
        confirmLabel: "Replace",
      }))
    ) {
      return;
    }
    writeDay(day, copyBlocks(stage.week[source] ?? []));
  };

  const isActive = stage.id === active.id;

  return (
    <div className="flex flex-col gap-5">
      <FieldGroup title="Stages">
        <ul aria-label="Stages" className="flex flex-col gap-1.5">
          {settings.stages.map((s) => {
            const selected = s.id === stage.id;
            const activeRow = s.id === active.id;
            return (
              <li
                key={s.id}
                className={cn(
                  "flex min-h-12 items-center gap-2 rounded-xl border bg-surface pr-1.5 transition-colors",
                  selected ? "border-ink" : "border-line hover:bg-surface-muted",
                )}
              >
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSelectedId(s.id)}
                  className={cn("flex min-h-12 min-w-0 flex-1 cursor-pointer items-center px-3 text-left text-sm", selected && "font-semibold")}
                >
                  <span className="truncate">{s.name}</span>
                </button>
                {activeRow ? (
                  <span className="flex-none rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-bold tracking-wider text-accent-ink">Active</span>
                ) : (
                  <Button className="min-h-9 flex-none px-3 text-[13px]" onClick={() => update.mutate((x) => ({ ...x, activeStageId: s.id }))}>
                    Use
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          onClick={addStage}
          className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-line text-sm font-semibold text-muted hover:bg-surface-muted"
        >
          <Icon name="plus" size={16} />
          New stage
        </button>
      </FieldGroup>

      <FieldGroup title={`Schedule for ${stage.name}`} aside={isActive ? <span className="text-[13px] font-medium text-accent">In use</span> : null}>
        <div className="grid gap-2.5">
          <label className="flex flex-col gap-1 text-[13px] text-muted">
            Name
            <input
              key={`${stage.id}-${stage.name}`}
              defaultValue={stage.name}
              autoFocus={nameFocusId === stage.id}
              onFocus={(e) => nameFocusId === stage.id && e.target.select()}
              onBlur={(e) => {
                const name = e.target.value.trim();
                if (name && name !== stage.name) writeStage({ name });
                else e.target.value = stage.name;
                setNameFocusId(null);
              }}
              className={inputClass}
            />
          </label>
          <div className="flex flex-col gap-1 text-[13px] text-muted">
            <span>Monday to Friday</span>
            <ChipGroup
              label="Schedule type"
              value={stage.perDay ? "perDay" : "same"}
              onChange={(v) => setPerDay(v === "perDay")}
              options={[
                { value: "same", label: "Same every day" },
                { value: "perDay", label: "One per day" },
              ]}
            />
          </div>
        </div>

        {stage.perDay ? (
          <>
            <ChipGroup label="Day" value={day} onChange={setDay} options={CLASS_DAYS.map((label, i) => ({ value: i, label }))} />
            {day === 5 && <p className="text-[13px] text-muted">Empty: uses the weekend schedule.</p>}
            <BlockListEditor key={`${stage.id}-${day}`} blocks={dayBlocks} onChange={(next) => writeDay(day, next)} />
            {CLASS_DAYS.some((_, i) => i !== day && (stage.week[i] ?? []).length > 0) && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[13px] text-muted">Copy from:</span>
                {CLASS_DAYS.map((label, i) =>
                  i === day || (stage.week[i] ?? []).length === 0 ? null : (
                    <Button key={label} className="min-h-9 px-2.5 text-[13px]" onClick={() => copyFrom(i)}>
                      {label}
                    </Button>
                  ),
                )}
              </div>
            )}
          </>
        ) : (
          <BlockListEditor key={stage.id} blocks={stage.blocks} onChange={(next) => writeStage({ blocks: next })} />
        )}

        {settings.stages.length > 1 && (
          <Button variant="link" className="mt-2 self-start text-danger" onClick={removeStage}>
            Delete stage
          </Button>
        )}
      </FieldGroup>
    </div>
  );
}

/**
 * Lista editable de bloques, ordenada por hora. Las horas quedan fijas en su columna:
 * al arrastrar una actividad sobre otra, se mueven solo las actividades.
 */
function BlockListEditor({ blocks, onChange }: { blocks: Block[]; onChange: (next: Block[]) => void }) {
  const confirm = useConfirm();
  const sorted = sortBlocks(blocks);
  const [focusId, setFocusId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const ends = resolveEnds(sorted);
  const [timesFor, setTimesFor] = useState<string | null>(null);
  const editing = sorted.find((b) => b.id === timesFor) ?? null;
  const [actionFor, setActionFor] = useState<string | null>(null);
  const choosing = sorted.find((b) => b.id === actionFor) ?? null;
  const write = (next: Block[]) => onChange(sortBlocks(next));

  // Cambiar de lugar dos actividades = intercambiar sus horas: cada hora queda en su fila.
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) onChange(swapBlockTimes(sorted, String(active.id), String(over.id)));
  };

  return (
    <>
      {sorted.length === 0 && <p className="py-1 text-sm text-muted">No blocks yet.</p>}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={sorted.map((b) => b.id)} strategy={rectSwappingStrategy}>
          {sorted.map((b, i) => (
            <div key={`slot-${i}`} className="grid grid-cols-[minmax(0,104px)_minmax(0,1fr)] items-center gap-1.5">
              <button
                type="button"
                aria-label={`Time of ${b.title}: ${b.time} to ${ends[i]}`}
                onClick={() => setTimesFor(b.id)}
                className="flex h-14 min-w-0 cursor-pointer items-center justify-center rounded-xl border border-line bg-surface px-1 text-sm tabular-nums"
              >
                {b.time}
                <span className={cn("ml-0.5", !b.end && "text-muted")}>–{ends[i]}</span>
              </button>
              <ActivityCard
                block={b}
                autoFocus={focusId === b.id}
                onRename={(title) => {
                  // El nombre es libre. Solo si el bloque todavía no tiene acción, se sugiere una por el nombre.
                  const suggested = b.kind === "generic" ? inferBlockKind(title) : null;
                  write(sorted.map((x) => (x.id === b.id ? (suggested ? withAction({ ...x, title }, suggested) : { ...x, title }) : x)));
                }}
                onAction={() => setActionFor(b.id)}
                onRemove={async () => {
                  if (
                    await confirm({
                      title: `Remove “${b.title}”?`,
                      confirmLabel: "Remove",
                    })
                  )
                    write(sorted.filter((x) => x.id !== b.id));
                }}
              />
            </div>
          ))}
        </SortableContext>
      </DndContext>
      <TimeSheet
        block={editing}
        autoEnd={editing ? (ends[sorted.indexOf(editing)] ?? editing.time) : ""}
        onClose={() => setTimesFor(null)}
        onSave={(time, end) => {
          if (!editing) return;
          const { end: _old, ...rest } = editing;
          write(sorted.map((x) => (x.id === editing.id ? (end ? { ...rest, time, end } : { ...rest, time }) : x)));
          setTimesFor(null);
        }}
      />
      <ActionSheet block={choosing} onClose={() => setActionFor(null)} onChange={(kind, meal) => choosing && write(sorted.map((x) => (x.id === choosing.id ? withAction(x, kind, meal) : x)))} />
      <Button
        variant="link"
        className="self-start"
        onClick={() => {
          const id = newId();
          setFocusId(id);
          write([
            ...sorted,
            {
              id,
              time: nextBlockTime(sorted),
              title: "New block",
              kind: "generic",
            },
          ]);
        }}
      >
        + Agregar bloque
      </Button>
    </>
  );
}

/** Panel para elegir qué hace un bloque en Hoy. Se guarda al tocar una opción. */
function ActionSheet({ block, onClose, onChange }: { block: Block | null; onClose: () => void; onChange: (kind: BlockKind, meal?: MealSlot) => void }) {
  const action = ACTIONS.find((a) => a.value === block?.kind);
  return (
    <Sheet open={block !== null} onClose={onClose} title={block ? `What “${block.title}” does` : ""}>
      {block && (
        <div className="flex flex-col gap-3">
          <ChipGroup label="Action" value={block.kind} onChange={(kind) => onChange(kind)} options={ACTIONS} columns={3} />
          {block.kind === "meal" && (
            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] text-muted">Which meal is it?</span>
              <ChipGroup label="Meal" value={block.meal ?? "lunch"} onChange={(meal) => onChange("meal", meal)} options={MEALS} columns={3} />
            </div>
          )}
          {action && <p className="text-[13px] text-muted">{action.hint}</p>}
          <Button variant="primary" size="lg" onClick={onClose}>
            Done
          </Button>
        </div>
      )}
    </Sheet>
  );
}

/** Panel para cambiar el inicio y el fin de un bloque. Sin fin, termina cuando empieza el siguiente. */
function TimeSheet({ block, autoEnd, onClose, onSave }: { block: Block | null; autoEnd: string; onClose: () => void; onSave: (time: string, end: string | null) => void }) {
  return (
    <Sheet open={block !== null} onClose={onClose} title={block ? `Time of ${block.title}` : ""}>
      {block && <TimeForm key={block.id} block={block} autoEnd={autoEnd} onSave={onSave} />}
    </Sheet>
  );
}

function TimeForm({ block, autoEnd, onSave }: { block: Block; autoEnd: string; onSave: (time: string, end: string | null) => void }) {
  const [time, setTime] = useState(padTime(block.time));
  const [end, setEnd] = useState(block.end ? padTime(block.end) : "");
  const start = unpadTime(time);
  const finish = end ? unpadTime(end) : null;
  const startValid = /^\d{1,2}:\d{2}$/.test(start);
  const endValid = finish === null || (startValid && isValidEnd(start, finish));
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (startValid && endValid) onSave(start, finish);
      }}
    >
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-[13px] text-muted">
          Starts
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="h-13 rounded-xl border border-line bg-surface px-3 text-base text-ink" />
        </label>
        <label className="flex flex-col gap-1 text-[13px] text-muted">
          Ends
          <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} className="h-13 rounded-xl border border-line bg-surface px-3 text-base text-ink" />
        </label>
      </div>
      {!endValid ? (
        <p className="text-[13px] text-warn-ink">The end time must be after the start.</p>
      ) : finish === null ? (
        <p className="text-[13px] text-muted">No end time: until {autoEnd}, when the next one starts.</p>
      ) : (
        <Button variant="link" className="self-start text-muted" onClick={() => setEnd("")}>
          Remove end time
        </Button>
      )}
      <Button type="submit" variant="primary" size="lg" disabled={!startValid || !endValid}>
        Done
      </Button>
    </form>
  );
}

/** La parte que se arrastra: la actividad (nombre y quitar), sin la hora. */
function ActivityCard({
  block: b,
  autoFocus,
  onRename,
  onAction,
  onRemove,
}: {
  block: Block;
  autoFocus: boolean;
  onRename: (title: string) => void;
  onAction: () => void;
  onRemove: () => void;
}) {
  const short = actionShort(b);
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: b.id });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("flex h-14 min-w-0 items-center rounded-xl border border-line bg-surface", isDragging && "relative z-10 border-ink shadow-lg")}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        aria-label={`Move ${b.title}`}
        className="flex h-full w-9 flex-none cursor-grab touch-none items-center justify-center text-muted active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <Icon name="grip" size={18} strokeWidth={3} />
      </button>
      <div className="flex min-w-0 flex-1 flex-col items-start">
        <input
          // Se vuelve a montar si el nombre cambia desde afuera.
          key={b.title}
          aria-label={`Name of the block ${b.title}`}
          defaultValue={b.title}
          autoFocus={autoFocus}
          onFocus={(e) => autoFocus && e.target.select()}
          onBlur={(e) => {
            const title = e.target.value.trim();
            if (title && title !== b.title) onRename(title);
            else e.target.value = b.title;
          }}
          className="h-7 w-full min-w-0 bg-transparent px-1 text-sm outline-none"
        />
        <button
          type="button"
          aria-label={`Action of ${b.title}: ${short || "none"}`}
          onClick={onAction}
          className={cn("flex h-6 max-w-full cursor-pointer items-center gap-0.5 truncate rounded-md px-1 text-xs font-semibold", short ? "text-accent" : "text-muted")}
        >
          {short ? `${b.kind === "meal" ? "Meal · " : ""}${short}` : "+ Choose action"}
        </button>
      </div>
      <button type="button" aria-label={`Remove ${b.title}`} onClick={onRemove} className="flex h-full w-10 flex-none cursor-pointer items-center justify-center text-muted">
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}
