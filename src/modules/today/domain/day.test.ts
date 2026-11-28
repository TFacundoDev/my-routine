import { describe, expect, it } from "vitest";
import type { Block } from "@/modules/settings";
import { activeBlocks, buildDayPlan, formatKm, parseKm, currentBlockId, dayResult, describeMilestone, nextMilestone, resolveSchedule } from "./day";

const blocks: Block[] = [
  { id: "b", time: "7:00", title: "Desayuno", kind: "meal" },
  { id: "e", time: "7:30", title: "Inglés", kind: "english" },
  { id: "w", time: "8:00", title: "Bootcamp", kind: "work" },
  { id: "g", time: "19:15", title: "Gym", kind: "gym" },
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
  it("lo que hoy no se hace queda fuera de lo que cuenta", () => {
    const plan = buildDayPlan(blocks, []);
    expect(activeBlocks(plan, new Set(["w"])).map((b) => b.id)).toEqual(["b", "e", "g"]);
  });

  it("ordena los bloques puntuales por hora", () => {
    const plan = buildDayPlan(blocks, [{ id: "x", time: "11:00", title: "Turno" }]);
    expect(plan.map((b) => b.id)).toEqual(["b", "e", "w", "x", "g"]);
  });

  it("marca como actual el último bloque que ya empezó", () => {
    const plan = buildDayPlan(blocks, []);
    expect(currentBlockId(plan, 9 * 60)).toBe("w");
    expect(currentBlockId(plan, 6 * 60)).toBeNull();
  });
});

describe("resultado del día", () => {
  it("nunca marca un día como fallado", () => {
    expect(dayResult({ done: 0, total: 9 })).toBe("free");
    expect(dayResult(null)).toBe("free");
  });

  it("distingue completo y parcial", () => {
    expect(dayResult({ done: 9, total: 9 })).toBe("complete");
    expect(dayResult({ done: 3, total: 9 })).toBe("partial");
  });

});

describe("km corridos", () => {
  it("acepta coma o punto y rechaza lo que no es un número", () => {
    expect(parseKm("2,5")).toBe(2.5);
    expect(parseKm("3")).toBe(3);
    expect(parseKm("")).toBeNull();
    expect(parseKm("0")).toBeNull();
    expect(parseKm("abc")).toBeNull();
    expect(formatKm(2.5)).toBe("2,5 km");
  });
});
