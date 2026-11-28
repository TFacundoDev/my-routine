import { describe, expect, it } from "vitest";
import type { Block } from "@/modules/settings";
import { activeBlocks, buildDayPlan, formatKm, parseKm, currentBlockId, dayResult, describeMilestone, nextMilestone, scheduleForDate, upcomingMilestones } from "./day";

const blocks: Block[] = [
  { id: "b", time: "7:00", title: "Desayuno", kind: "meal" },
  { id: "e", time: "7:30", title: "Inglés", kind: "english" },
  { id: "w", time: "8:00", title: "Bootcamp", kind: "work" },
  { id: "g", time: "19:15", title: "Gym", kind: "gym" },
];

describe("etapas", () => {
  const b = (id: string): Block => ({ id, time: "8:00", title: id, kind: "generic" });
  const settings = {
    schedules: { semester: [b("fin")], vacation: [b("vac")], weekend: [b("finde")] },
    classWeek: [[b("lun")], [b("mar")], [], [], [], []],
    calendar: { semesterEndsOn: "2026-12-18", milestones: [], classSeason: null as { startsOn: string; endsOn: string } | null },
  };
  const ids = (date: string, s = settings) => scheduleForDate(date, s).blocks.map((x) => x.id);

  it("usa fin de año hasta su último día y vacaciones después", () => {
    expect(ids("2026-12-18")).toEqual(["fin"]);
    expect(ids("2026-12-21")).toEqual(["vac"]);
  });

  it("los fines de semana usan su propio horario", () => {
    expect(ids("2026-12-05")).toEqual(["finde"]);
  });

  it("en la cursada cada día tiene su horario, y el sábado vacío sigue siendo finde", () => {
    const withSeason = { ...settings, calendar: { ...settings.calendar, classSeason: { startsOn: "2027-03-08", endsOn: "2027-07-02" } } };
    expect(ids("2027-03-08", withSeason)).toEqual(["lun"]);
    expect(ids("2027-03-09", withSeason)).toEqual(["mar"]);
    expect(scheduleForDate("2027-03-08", withSeason).title).toBe("Cursada · lunes");
    expect(ids("2027-03-13", withSeason)).toEqual(["finde"]);
    expect(ids("2027-07-05", withSeason)).toEqual(["vac"]);
  });

  it("con un sábado cargado, ese sábado es de cursada", () => {
    const week = [...settings.classWeek];
    week[5] = [b("sab")];
    const withSat = { ...settings, classWeek: week, calendar: { ...settings.calendar, classSeason: { startsOn: "2027-03-08", endsOn: "2027-07-02" } } };
    expect(ids("2027-03-13", withSat)).toEqual(["sab"]);
  });

  it("encuentra la próxima fecha importante", () => {
    const milestones = [
      { date: "2026-12-17", label: "Final" },
      { date: "2026-12-14", label: "Entrega" },
    ];
    expect(nextMilestone("2026-11-30", milestones)).toEqual({ label: "Entrega", days: 14 });
    expect(nextMilestone("2026-12-20", milestones)).toBeNull();
    expect(describeMilestone({ label: "Entrega", days: 0 })).toBe("Hoy: Entrega");
    expect(upcomingMilestones("2026-11-30", milestones).map((m) => m.label)).toEqual(["Entrega", "Final"]);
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
