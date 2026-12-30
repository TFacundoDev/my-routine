import { describe, expect, it } from "vitest";
import { featuredMilestones, guessMilestoneKind, milestoneKind, pastMilestones, upcomingMilestones } from "./milestones";
import type { Milestone } from "./settings";

const names = (list: Array<{ milestone: Milestone }>) => list.map((m) => m.milestone.label);

describe("fechas importantes", () => {
  it("sugiere la categoría por el nombre, y la elegida manda", () => {
    expect(["Final de Métodos", "Proyecto CVA", "Entrega del bootcamp", "Cumpleaños de Ana", "Turno médico", "Finalizar trámite"].map(guessMilestoneKind)).toEqual([
      "exam",
      "project",
      "project",
      "birthday",
      "other",
      "other",
    ]);
    expect(milestoneKind({ date: "2027-01-01", label: "Final de la copa", kind: "other" })).toBe("other");
  });

  it("separa las que vienen de las que pasaron, por día y hora", () => {
    const milestones: Milestone[] = [
      { date: "2026-12-14", label: "Ya pasó" },
      { date: "2026-12-31", label: "Cena" },
      { date: "2026-12-31", label: "Turno", time: "9:30" },
      { date: "2026-12-30", label: "Hoy" },
    ];
    expect(names(upcomingMilestones(milestones, "2026-12-30"))).toEqual(["Hoy", "Turno", "Cena"]);
    expect(names(pastMilestones(milestones, "2026-12-30"))).toEqual(["Ya pasó"]);
  });

  it("un cumpleaños vuelve todos los años", () => {
    const next = (date: string, today: string) => upcomingMilestones([{ date, label: "Ana", kind: "birthday" }], today)[0]?.date;
    expect(next("1999-01-05", "2026-12-30")).toBe("2027-01-05");
    expect(next("1999-12-30", "2026-12-30")).toBe("2026-12-30");
    expect(next("2000-02-29", "2026-12-30")).toBe("2027-02-28");
    expect(next("2000-02-29", "2027-12-30")).toBe("2028-02-29");
  });

  it("en Hoy va primero lo importante, y también lo que llega antes si falta poco", () => {
    const featured = (milestones: Milestone[]) => names(featuredMilestones(upcomingMilestones(milestones, "2026-12-30")));
    const exam: Milestone = { date: "2027-02-15", label: "Final de Métodos" };
    expect(featured([exam, { date: "2027-01-02", label: "Cumple de Ana" }])).toEqual(["Final de Métodos", "Cumple de Ana"]);
    expect(featured([exam, { date: "2027-01-30", label: "Cumple de Ana" }])).toEqual(["Final de Métodos"]);
    expect(featured([{ date: "2027-01-30", label: "Cumple de Ana" }])).toEqual(["Cumple de Ana"]);
    expect(featured([])).toEqual([]);
  });
});
