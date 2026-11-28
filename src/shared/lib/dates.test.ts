import { describe, expect, it } from "vitest";
import { addDays, daysBetween, formatDayShort, formatWeekRange, isWeekend, startOfWeek, timeToMinutes, weekdayIndex } from "./dates";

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
    expect(formatDayShort("2026-11-30")).toBe("Lunes 30/11");
    expect(formatWeekRange("2026-11-23")).toBe("23 al 29 de noviembre");
    expect(formatWeekRange("2026-11-30")).toBe("30 de noviembre al 6 de diciembre");
  });

  it("convierte horas a minutos y rechaza formatos inválidos", () => {
    expect(timeToMinutes("7:30")).toBe(450);
    expect(timeToMinutes("19:15")).toBe(1155);
    expect(timeToMinutes("25:00")).toBeNull();
    expect(timeToMinutes("hola")).toBeNull();
  });
});
