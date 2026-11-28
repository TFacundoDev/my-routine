import { describe, expect, it } from "vitest";
import { inferBlockKind, nextBlockTime, sortBlocks, swapBlockTimes, unpadTime, type Block } from "./settings";

describe("tipo de bloque por nombre", () => {
  it("reconoce comidas, inglés, gym y correr", () => {
    expect(inferBlockKind("Almuerzo")).toBe("meal");
    expect(inferBlockKind("Cena y postre")).toBe("meal");
    expect(inferBlockKind("Inglés")).toBe("english");
    expect(inferBlockKind("Gym")).toBe("gym");
    expect(inferBlockKind("Salir a correr")).toBe("run");
    expect(inferBlockKind("Clase de Redes")).toBeNull();
  });
});

describe("orden de los bloques", () => {
  const b = (id: string, time: string): Block => ({ id, time, title: id, kind: "generic" });

  it("se ordenan por hora", () => {
    expect(sortBlocks([b("gym", "19:15"), b("desayuno", "7:00"), b("clase", "10:00")]).map((x) => x.id)).toEqual(["desayuno", "clase", "gym"]);
  });

  it("arrastrar uno sobre otro intercambia sus horarios", () => {
    const swapped = swapBlockTimes([b("ingles", "7:30"), b("gym", "19:15")], "ingles", "gym");
    expect(swapped.map((x) => `${x.id} ${x.time}`)).toEqual(["gym 7:30", "ingles 19:15"]);
  });

  it("un bloque nuevo va una hora después del último", () => {
    expect(nextBlockTime([b("a", "7:00"), b("b", "21:00")])).toBe("22:00");
    expect(nextBlockTime([])).toBe("12:00");
    expect(unpadTime("08:05")).toBe("8:05");
  });
});
