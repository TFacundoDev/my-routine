import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearRank, getRank, includesAi, RANKS, restoreRank, setRank } from "./rank";

beforeEach(() => {
  const saved = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => void saved.set(key, value),
    removeItem: (key: string) => void saved.delete(key),
  });
  clearRank();
});

describe("rango de la cuenta", () => {
  it("la IA no se ofrece a una cuenta básica", () => {
    expect(RANKS.filter(includesAi)).toEqual(["admin", "plus"]);
    expect(includesAi(null)).toBe(true);
  });

  it("se recuerda para esa cuenta, y no para otra que entre en el mismo dispositivo", () => {
    setRank("ana", "basic");
    restoreRank("ana");
    expect(getRank()).toBe("basic");
    restoreRank("beto");
    expect(getRank()).toBeNull();
  });
});
