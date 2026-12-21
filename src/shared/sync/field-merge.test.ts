import { describe, expect, it } from "vitest";
import { mergeFields, stampFields } from "./field-merge";

const FIELDS = ["done", "extras"];
type Rec = { updatedAt: string; fieldsUpdatedAt?: Record<string, string>; [key: string]: unknown };
const rec = (updatedAt: string, data: Record<string, unknown>, fieldsUpdatedAt?: Record<string, string>): Rec => ({
  id: "d",
  updatedAt,
  ...data,
  ...(fieldsUpdatedAt ? { fieldsUpdatedAt } : {}),
});

describe("combinar por campo", () => {
  it("al guardar, solo lo que cambió toma la fecha nueva", () => {
    const before = rec("2026-12-21T08:00:00.000Z", { done: [], extras: [] }, { done: "2026-12-21T08:00:00.000Z", extras: "2026-12-21T08:00:00.000Z" });
    const after = stampFields(before, rec("2026-12-21T10:00:00.000Z", { done: ["b1"], extras: [] }), FIELDS);
    expect(after.fieldsUpdatedAt).toEqual({ done: "2026-12-21T10:00:00.000Z", extras: "2026-12-21T08:00:00.000Z" });
  });

  it("de cada campo queda el más nuevo, venga de donde venga", () => {
    const pc = rec("2026-12-21T09:00:00.000Z", { done: [], extras: ["x"] }, { done: "2026-12-21T08:00:00.000Z", extras: "2026-12-21T09:00:00.000Z" });
    const phone = rec("2026-12-21T10:00:00.000Z", { done: ["b1"], extras: [] }, { done: "2026-12-21T10:00:00.000Z", extras: "2026-12-21T08:00:00.000Z" });
    const merged = mergeFields(phone, pc, FIELDS);
    expect(merged).toMatchObject({ done: ["b1"], extras: ["x"], updatedAt: "2026-12-21T10:00:00.000Z" });
    expect(mergeFields(pc, phone, FIELDS)).toMatchObject({ done: ["b1"], extras: ["x"] });
  });

  it("los registros viejos sin marcas usan la fecha del registro entero", () => {
    const old = rec("2026-12-21T09:00:00.000Z", { done: ["viejo"], extras: [] });
    const fresh = rec("2026-12-21T10:00:00.000Z", { done: ["nuevo"], extras: [] });
    expect(mergeFields(old, fresh, FIELDS).done).toEqual(["nuevo"]);
  });
});
