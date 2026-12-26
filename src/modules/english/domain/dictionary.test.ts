import { describe, expect, it } from "vitest";
import { hasMeaning, mainMeaning, toggleMeaning } from "./dictionary";

describe("elegir significados", () => {
  it("se pueden elegir varios y sacar uno, sin tocar lo escrito a mano", () => {
    let translation = toggleMeaning("", "rama");
    translation = toggleMeaning(translation, "sucursal");
    expect(translation).toBe("rama, sucursal");
    expect(toggleMeaning(translation, "rama")).toBe("sucursal");
    expect(toggleMeaning("ramita mía", "rama")).toBe("ramita mía, rama");
  });

  it("reconoce uno ya elegido sin mirar mayúsculas ni tildes", () => {
    expect(hasMeaning("Línea, rama", "linea")).toBe(true);
    expect(hasMeaning("ramal", "rama")).toBe(false);
  });

  it("la oración se pide con el primero", () => {
    expect(mainMeaning(" rama , sucursal")).toBe("rama");
    expect(mainMeaning("  ")).toBe("");
  });
});
