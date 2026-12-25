import { describe, expect, it } from "vitest";
import { createEntity } from "@/shared/domain/entity";
import { addExtraBlock, changedFields, removeExtraBlock, setBlockDone, setBlockSkipped, setRun } from "./day-changes";
import type { DayLog } from "./day-log";

const day = (changes: Partial<DayLog> = {}) =>
  createEntity<DayLog>({ date: "2026-12-25", doneBlockIds: [], skippedBlockIds: [], runKm: null, extraBlocks: [], summary: null, ...changes });
const extra = (replaces?: string) => ({ id: "x", time: "9:00", end: "10:00", title: "Turno médico", ...(replaces ? { replaces } : {}) });

describe("cambios de un día", () => {
  it("marcar dos veces no repite el bloque, y el registro original no cambia", () => {
    const before = day();
    const once = setBlockDone(before, "a", true);
    expect(setBlockDone(once, "a", true).doneBlockIds).toEqual(["a"]);
    expect(before.doneBlockIds).toEqual([]);
  });

  it("correr guarda los km al marcarlo y los olvida al desmarcarlo", () => {
    const ran = setRun(day(), "run", 2.5);
    expect(ran).toMatchObject({ doneBlockIds: ["run"], runKm: 2.5 });
    expect(setRun(ran, "run", null)).toMatchObject({ doneBlockIds: [], runKm: null });
  });

  it("lo que hoy no se hace deja de estar marcado", () => {
    const skipped = setBlockSkipped(day({ doneBlockIds: ["a", "b"] }), "a", true);
    expect(skipped).toMatchObject({ doneBlockIds: ["b"], skippedBlockIds: ["a"] });
    expect(setBlockSkipped(skipped, "a", false).skippedBlockIds).toEqual([]);
  });

  it("un reemplazo saca de la cuenta al bloque original, y al quitarlo vuelve", () => {
    const replaced = addExtraBlock(day({ doneBlockIds: ["ingles"] }), extra("ingles"));
    expect(replaced).toMatchObject({ doneBlockIds: [], skippedBlockIds: ["ingles"] });
    const back = removeExtraBlock(setBlockDone(replaced, "x", true), "x");
    expect(back).toMatchObject({ extraBlocks: [], doneBlockIds: [], skippedBlockIds: [] });
  });

  it("deshacer un cambio no pisa lo que se hizo después en otra parte del día", () => {
    const before = day();
    const undo = changedFields(before, setBlockSkipped(before, "a", true));
    const later = addExtraBlock(setBlockSkipped(before, "a", true), extra());
    expect({ ...later, ...undo }).toMatchObject({ skippedBlockIds: [], extraBlocks: [{ id: "x" }] });
  });

  it("quitar algo que no reemplazaba nada no toca lo que habías salteado", () => {
    const log = addExtraBlock(day({ skippedBlockIds: ["gym"] }), extra());
    expect(removeExtraBlock(log, "x").skippedBlockIds).toEqual(["gym"]);
  });
});
