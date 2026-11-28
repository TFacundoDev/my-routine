import { describe, expect, it } from "vitest";
import { inferBlockKind } from "./settings";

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
