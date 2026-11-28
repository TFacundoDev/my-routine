import { describe, expect, it } from "vitest";
import type { Block } from "@/modules/settings";
import { buildDayPlan, closingMessage, currentBlockId, dayResult, describeMilestone, nextMilestone, resolveSchedule } from "./day";

const blocks: Block[] = [
  { id: "b", time: "7:00", title: "Desayuno", kind: "meal", minimal: true },
  { id: "e", time: "7:30", title: "Inglés", kind: "english", minimal: true },
  { id: "w", time: "8:00", title: "Bootcamp", kind: "work", minimal: false },
  { id: "g", time: "19:15", title: "Gym", kind: "gym", minimal: true },
];

describe("etapas", () => {
  it("usa semestre hasta la fecha de fin y vacaciones después", () => {
    expect(resolveSchedule("2026-12-18", "2026-12-18")).toBe("semester");
    expect(resolveSchedule("2026-12-21", "2026-12-18")).toBe("vacation");
  });

  it("los fines de semana usan su propio horario", () => {
    expect(resolveSchedule("2026-12-05", "2026-12-18")).toBe("weekend");
  });

  it("encuentra la próxima fecha importante", () => {
    const milestones = [
      { date: "2026-12-17", label: "Final" },
      { date: "2026-12-14", label: "Entrega" },
    ];
    expect(nextMilestone("2026-11-30", milestones)).toEqual({ label: "Entrega", days: 14 });
    expect(nextMilestone("2026-12-20", milestones)).toBeNull();
    expect(describeMilestone({ label: "Entrega", days: 0 })).toBe("Hoy: Entrega");
  });
});

describe("plan del día", () => {
  it("el modo liviano deja solo lo mínimo y ajusta los nombres", () => {
    const plan = buildDayPlan(blocks, { light: true, extras: [] });
    expect(plan.map((b) => b.id)).toEqual(["b", "e", "g"]);
    expect(plan.find((b) => b.id === "e")?.title).toBe("Inglés (15 min)");
  });

  it("ordena los bloques puntuales por hora", () => {
    const plan = buildDayPlan(blocks, { light: false, extras: [{ id: "x", time: "11:00", title: "Turno" }] });
    expect(plan.map((b) => b.id)).toEqual(["b", "e", "w", "x", "g"]);
  });

  it("marca como actual el último bloque que ya empezó", () => {
    const plan = buildDayPlan(blocks, { light: false, extras: [] });
    expect(currentBlockId(plan, 9 * 60)).toBe("w");
    expect(currentBlockId(plan, 6 * 60)).toBeNull();
  });
});

describe("resultado del día", () => {
  it("nunca marca un día como fallado", () => {
    expect(dayResult({ done: 3, total: 9, light: false })).toBe("free");
    expect(dayResult(null)).toBe("free");
  });

  it("distingue completo y liviano", () => {
    expect(dayResult({ done: 9, total: 9, light: false })).toBe("complete");
    expect(dayResult({ done: 5, total: 5, light: true })).toBe("light");
  });

  it("el mensaje de cierre no culpa", () => {
    expect(closingMessage(6, 9, false).title).toBe("Hoy hiciste 6 cosas");
    expect(closingMessage(9, 9, false).title).toBe("Día completo");
  });
});
