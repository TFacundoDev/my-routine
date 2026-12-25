"use client";

import { useState } from "react";
import { BLOCK_ACTIONS, isValidEnd, MEAL_SLOTS, padTime, unpadTime, type BlockKind, type MealSlot } from "@/modules/settings";
import { newId } from "@/shared/lib/id";
import { Button, ChipGroup, Sheet } from "@/shared/ui";
import type { PlannedBlock } from "../domain/day";
import type { ExtraBlock } from "../domain/day-log";

interface ExtraBlockSheetProps {
  open: boolean;
  /** Bloque a reemplazar, si se abrió desde su menú. */
  replacing: PlannedBlock | null;
  /** Lo que se puede reemplazar hoy: bloques del horario que todavía cuentan. */
  replaceable: PlannedBlock[];
  onClose: () => void;
  onAdd: (extra: ExtraBlock) => void;
}

/** Agregar algo solo a hoy, sumándolo o en lugar de un bloque del horario. */
export function ExtraBlockSheet({ open, onClose, ...form }: ExtraBlockSheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title={form.replacing ? "Reemplazar solo hoy" : "Agregar algo a hoy"}>
      <ExtraBlockForm {...form} />
    </Sheet>
  );
}

function ExtraBlockForm({ replacing, replaceable, onAdd }: Pick<ExtraBlockSheetProps, "replacing" | "replaceable" | "onAdd">) {
  const [title, setTitle] = useState("");
  const [time, setTime] = useState(replacing?.time ?? "11:00");
  const [end, setEnd] = useState(replacing?.end ?? "12:00");
  // Bloque que reemplaza ("" = se suma, no reemplaza nada).
  const [replaces, setReplaces] = useState(replacing?.id ?? "");
  // Al reemplazar, arranca con la acción del bloque original.
  const [kind, setKind] = useState<BlockKind>(replacing?.kind ?? "generic");
  const [meal, setMeal] = useState<MealSlot>(replacing?.meal ?? "lunch");
  const takeFrom = (block: PlannedBlock) => {
    setTime(block.time);
    setEnd(block.end);
    setKind(block.kind);
    if (block.meal) setMeal(block.meal);
  };

  return (
    <form
      className="flex flex-col gap-3"
      aria-describedby="extra-hint"
      onSubmit={(e) => {
        e.preventDefault();
        const name = title.trim();
        const from = unpadTime(time);
        const to = unpadTime(end);
        if (!name || !/^\d{1,2}:\d{2}$/.test(from) || !isValidEnd(from, to)) return;
        onAdd({
          id: newId(),
          time: from,
          end: to,
          title: name,
          ...(replaces ? { replaces } : {}),
          ...(kind !== "generic" ? { kind } : {}),
          ...(kind === "meal" ? { meal } : {}),
        });
      }}
    >
      <p id="extra-hint" className="text-[13px] text-muted">
        Un turno, un viaje, una salida. Es solo para hoy: mañana tu horario vuelve a ser el de siempre.
      </p>
      <input
        aria-label="Qué es"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Ej. Turno médico"
        className="h-13 rounded-xl border border-line bg-surface px-3 text-base"
      />
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-[13px] text-muted">
          Desde
          <input type="time" value={padTime(time)} onChange={(e) => setTime(e.target.value)} className="h-13 rounded-xl border border-line bg-surface px-3 text-base text-ink" />
        </label>
        <label className="flex flex-col gap-1 text-[13px] text-muted">
          Hasta
          <input type="time" value={padTime(end)} onChange={(e) => setEnd(e.target.value)} className="h-13 rounded-xl border border-line bg-surface px-3 text-base text-ink" />
        </label>
      </div>
      {!isValidEnd(unpadTime(time), unpadTime(end)) && <p className="text-[13px] text-warn-ink">La hora de fin tiene que ser después del inicio.</p>}
      <label className="flex flex-col gap-1 text-[13px] text-muted">
        ¿Reemplaza algo de tu horario?
        <select
          value={replaces}
          onChange={(e) => {
            const block = replaceable.find((b) => b.id === e.target.value);
            setReplaces(e.target.value);
            if (block) takeFrom(block);
          }}
          className="h-13 rounded-xl border border-line bg-surface px-3 text-base text-ink"
        >
          <option value="">No, se suma a lo de hoy</option>
          {replaceable.map((b) => (
            <option key={b.id} value={b.id}>
              {b.title} · {b.time} – {b.end}
            </option>
          ))}
        </select>
      </label>
      {replaces && <p className="-mt-1 text-[13px] text-muted">Ese bloque no cuenta hoy. Si quitás lo nuevo, vuelve a su lugar.</p>}
      <ChipGroup
        label="Qué acción tiene"
        value={kind}
        onChange={setKind}
        columns={3}
        options={BLOCK_ACTIONS.map((a) => ({ value: a.value, label: a.value === "generic" ? "Común" : a.label }))}
      />
      <p className="-mt-1 text-[13px] text-muted">{BLOCK_ACTIONS.find((a) => a.value === kind)?.hint}</p>
      {kind === "meal" && <ChipGroup label="Qué comida" value={meal} onChange={setMeal} columns={3} options={MEAL_SLOTS} />}
      <Button type="submit" variant="primary" size="lg">
        {replaces ? "Reemplazar solo hoy" : "Agregar a hoy"}
      </Button>
    </form>
  );
}
