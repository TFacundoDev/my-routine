import { describe, expect, it } from "vitest";
import { matches, plain } from "./text";

describe("comparar texto", () => {
  it("ignora mayúsculas, tildes y espacios de los costados", () => {
    expect(plain("  Índices Únicos ")).toBe("indices unicos");
    expect(matches("Volúmenes", "volu")).toBe(true);
    expect(matches("Volumenes", "volú")).toBe(true);
    expect(matches("Redes", "volu")).toBe(false);
  });
});
