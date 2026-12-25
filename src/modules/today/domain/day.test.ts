import { describe, expect, it } from "vitest";
import type { Block } from "@/modules/settings";
import { activeBlocks, buildDayPlan, formatKm, parseKm, currentBlockId, dayResult, describeDaysLeft, scheduleForDate, upcomingMilestones } from "./day";

const blocks: Block[] = [
  { id: "b", time: "7:00", title: "Desayuno", kind: "meal" },
  { id: "e", time: "7:30", title: "Inglés", kind: "english" },
  { id: "w", time: "8:00", title: "Bootcamp", kind: "generic" },
  { id: "g", time: "19:15", title: "Gym", kind: "gym" },
];

describe("etapas", () => {
  const b = (id: string): Block => ({ id, time: "8:00", title: id, kind: "generic" });
  const week = (...days: Block[][]) => [...days, ...Array.from({ length: 6 - days.length }, () => [])];
  const settings = {
    schedules: { weekend: [b("finde")] },
    stages: [
      { id: "vac", name: "Vacaciones", perDay: false, blocks: [b("vac")], week: week() },
      { id: "cur", name: "Cursada", perDay: true, blocks: [], week: week([b("lun")], [b("mar")]) },
    ],
    activeStageId: "vac",
  };
  const ids = (date: string, s = settings) => scheduleForDate(date, s).blocks.map((x) => x.id);

  it("de lunes a viernes usa la etapa activa, y el finde siempre su horario", () => {
    expect(ids("2026-12-21")).toEqual(["vac"]);
    expect(scheduleForDate("2026-12-21", settings).title).toBe("Vacaciones");
    expect(ids("2026-12-05")).toEqual(["finde"]);
    expect(ids("2026-12-06")).toEqual(["finde"]);
  });

  it("una etapa por día usa el horario de cada día, y el sábado vacío sigue siendo finde", () => {
    const classes = { ...settings, activeStageId: "cur" };
    expect(ids("2027-03-08", classes)).toEqual(["lun"]);
    expect(ids("2027-03-09", classes)).toEqual(["mar"]);
    expect(scheduleForDate("2027-03-08", classes).title).toBe("Cursada · Monday");
    expect(ids("2027-03-13", classes)).toEqual(["finde"]);
  });

  it("con un sábado cargado, ese sábado usa la etapa", () => {
    const withSat = { ...settings, activeStageId: "cur", stages: [{ id: "cur", name: "Cursada", perDay: true, blocks: [], week: week([], [], [], [], [], [b("sab")]) }] };
    expect(ids("2027-03-13", withSat)).toEqual(["sab"]);
  });

  it("si la etapa activa ya no existe, usa la primera", () => {
    expect(ids("2026-12-21", { ...settings, activeStageId: "borrada" })).toEqual(["vac"]);
  });

  it("ordena las fechas importantes que faltan y dice cuánto queda", () => {
    const milestones = [
      { date: "2026-12-17", label: "Final" },
      { date: "2026-12-14", label: "Entrega" },
    ];
    expect(upcomingMilestones("2026-11-30", milestones)[0]).toMatchObject({ label: "Entrega", days: 14 });
    expect(upcomingMilestones("2026-12-20", milestones)).toEqual([]);
    expect([0, 1, 14].map(describeDaysLeft)).toEqual(["Today", "Tomorrow", "in 14 days"]);
    expect(upcomingMilestones("2026-11-30", milestones).map((m) => m.label)).toEqual(["Entrega", "Final"]);
  });
});

describe("plan del día", () => {
  it("lo que hoy no se hace queda fuera de lo que cuenta", () => {
    const plan = buildDayPlan(blocks, []);
    expect(activeBlocks(plan, new Set(["w"])).map((b) => b.id)).toEqual(["b", "e", "g"]);
  });

  it("un agregado que reemplaza a un bloque del horario: cada uno sabe del otro", () => {
    const plan = buildDayPlan(blocks, [{ id: "x", time: "8:00", end: "19:15", title: "Turno médico", replaces: "w" }]);
    expect(plan.find((b) => b.id === "x")?.replaces).toBe(blocks.find((b) => b.id === "w")?.title);
    expect(plan.find((b) => b.id === "w")?.replacedBy).toBe("Turno médico");
    expect(plan.find((b) => b.id === "b")?.replacedBy).toBeNull();
  });

  it("lo agregado a un día puede tener acción; una comida sin cuál dicha es almuerzo", () => {
    const plan = buildDayPlan(blocks, [
      { id: "x", time: "12:00", title: "Almuerzo afuera", kind: "meal" },
      { id: "y", time: "13:00", title: "Cena", kind: "meal", meal: "dinner" },
      { id: "z", time: "14:00", title: "Turno" },
    ]);
    expect(plan.filter((b) => b.extra).map((b) => [b.kind, b.meal])).toEqual([
      ["meal", "lunch"],
      ["meal", "dinner"],
      ["generic", null],
    ]);
  });

    it("ordena los bloques puntuales por hora", () => {
    const plan = buildDayPlan(blocks, [{ id: "x", time: "11:00", title: "Turno" }]);
    expect(plan.map((b) => b.id)).toEqual(["b", "e", "w", "x", "g"]);
  });

  it("marca como actual el bloque que empezó y todavía no terminó", () => {
    const plan = buildDayPlan(blocks, []);
    expect(currentBlockId(plan, 9 * 60)).toBe("w");
    expect(currentBlockId(plan, 6 * 60)).toBeNull();
    expect(plan.map((x) => x.end)).toEqual(["7:30", "8:00", "19:15", "20:15"]);
  });

  it("con hora de fin, entre bloques no hay ninguno actual", () => {
    const plan = buildDayPlan([{ ...blocks[0]!, end: "7:20" }, blocks[1]!], []);
    expect(currentBlockId(plan, 7 * 60 + 25)).toBeNull();
    expect(currentBlockId(plan, 7 * 60 + 10)).toBe("b");
  });
});

describe("resultado del día", () => {
  it("nunca marca un día como fallado", () => {
    expect(dayResult({ done: 0, total: 9 })).toBe("empty");
    expect(dayResult(null)).toBe("empty");
    expect(dayResult({ done: 0, total: 0 })).toBe("free");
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
    expect(formatKm(2.5)).toBe("2.5 km");
  });
});
