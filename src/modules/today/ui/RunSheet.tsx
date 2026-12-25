"use client";

import { useState } from "react";
import { Button, Sheet } from "@/shared/ui";
import { parseKm } from "../domain/day";

/** Anotar los km al marcar Correr. Arranca con lo ya anotado o con la meta. */
export function RunSheet({ open, initialKm, onClose, onSave }: { open: boolean; initialKm: number; onClose: () => void; onSave: (km: number) => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="¿Cuántos km corriste?">
      <RunForm initialKm={initialKm} onSave={onSave} />
    </Sheet>
  );
}

function RunForm({ initialKm, onSave }: { initialKm: number; onSave: (km: number) => void }) {
  const [kmText, setKmText] = useState(String(initialKm).replace(".", ","));
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        const km = parseKm(kmText);
        if (km !== null) onSave(km);
      }}
    >
      <label className="flex items-center gap-2">
        <input
          aria-label="Kilómetros"
          value={kmText}
          onChange={(e) => setKmText(e.target.value)}
          inputMode="decimal"
          className="h-13 w-28 rounded-xl border border-line bg-surface px-3 text-xl font-semibold"
        />
        <span className="text-base text-muted">km</span>
      </label>
      {kmText.trim() !== "" && parseKm(kmText) === null && <p className="text-[13px] text-warn-ink">Escribí un número, por ejemplo 2,5.</p>}
      <Button type="submit" variant="primary" size="lg" disabled={parseKm(kmText) === null}>
        Listo
      </Button>
    </form>
  );
}
