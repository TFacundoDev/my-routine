import { describe, expect, it } from "vitest";
import { addDays, dayOf, daysBetween, formatDayShort, formatWeekRange, isBetween, isWeekend, startOfWeek, timeToMinutes, weekdayIndex, describeDaysLeft } from "./dates";

describe("dates", () => {
  it("suma días cruzando meses", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(addDays("2026-12-01", -1)).toBe("2026-11-30");
  });

  it("calcula el día de la semana empezando en lunes", () => {
    expect(weekdayIndex("2026-11-30")).toBe(0); // lunes
    expect(weekdayIndex("2026-12-06")).toBe(6); // domingo
    expect(isWeekend("2026-12-05")).toBe(true);
    expect(isWeekend("2026-12-04")).toBe(false);
  });

  it("encuentra el lunes de la semana", () => {
    expect(startOfWeek("2026-12-03")).toBe("2026-11-30");
    expect(startOfWeek("2026-11-30")).toBe("2026-11-30");
  });

  it("cuenta días entre fechas", () => {
    expect(daysBetween("2026-11-30", "2026-12-14")).toBe(14);
  });

  it("formatea para la interfaz", () => {
    expect(formatDayShort("2026-11-30")).toBe("Mon, Nov 30");
    expect(formatWeekRange("2026-11-23")).toBe("Nov 23 – 29");
    expect(formatWeekRange("2026-11-30")).toBe("Nov 30 – Dec 6");
  });

  it("convierte horas a minutos y rechaza formatos inválidos", () => {
    expect(timeToMinutes("7:30")).toBe(450);
    expect(timeToMinutes("19:15")).toBe(1155);
    expect(timeToMinutes("25:00")).toBeNull();
    expect(timeToMinutes("hola")).toBeNull();
  });
});

describe("cuánto falta", () => {
  it("lo dice en palabras", () => {
    expect([0, 1, 14].map(describeDaysLeft)).toEqual(["Today", "Tomorrow", "in 14 days"]);
  });

  it("un momento guardado cuenta en el día local, no en el de UTC", () => {
    const night = new Date(2026, 11, 24, 22, 30);
    expect(dayOf(night.toISOString())).toBe("2026-12-24");
    expect(isBetween("2026-12-24", "2026-12-21", "2026-12-24")).toBe(true);
    expect(isBetween("2026-12-25", "2026-12-21", "2026-12-24")).toBe(false);
  });
});
