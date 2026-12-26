import { describe, expect, it } from "vitest";
import { version as packageVersion } from "../../../package.json";
import { changesOf, compareVersions, publishedSchema, releasesAfter, type Release } from "./release";
import { RELEASES } from "./releases";

const release = (version: string, changes: Release["changes"] = []): Release => ({ version, date: "2026-01-01", changes });

describe("novedades de cada versión", () => {
  it("la más nueva va primera y es la de package.json", () => {
    const versions = RELEASES.map((r) => r.version);
    expect(versions).toEqual([...versions].sort((a, b) => compareVersions(b, a)));
    expect(new Set(versions).size).toBe(versions.length);
    expect(versions[0]).toBe(packageVersion);
  });

  it("cada una tiene número, fecha y cambios escritos en los dos idiomas", () => {
    for (const { version, date, changes } of RELEASES) {
      expect(version).toMatch(/^\d+\.\d+\.\d+$/);
      expect(new Date(date).toISOString().slice(0, 10)).toBe(date);
      expect(changes.length).toBeGreaterThan(0);
      for (const change of changes) {
        // Frases cortas: tienen que entrar en el aviso del celular.
        for (const text of [change.en, change.es]) {
          expect(text.trim().length, `${version}: falta un texto`).toBeGreaterThan(0);
          expect(text.length, text).toBeLessThanOrEqual(80);
        }
      }
    }
  });

  it("compara por número, no por letra", () => {
    expect(compareVersions("1.10.0", "1.9.3")).toBeGreaterThan(0);
    expect(compareVersions("1.2.0", "1.2.0")).toBe(0);
  });

  it("junta lo de todas las versiones que faltaban, lo nuevo primero", () => {
    const fix = { kind: "fix", en: "f", es: "f" } as const;
    const added = { kind: "new", en: "n", es: "n" } as const;
    const missed = releasesAfter([release("1.2.0", [fix]), release("1.1.0", [added]), release("1.0.0", [added])], "1.0.0");
    expect(missed.map((r) => r.version)).toEqual(["1.2.0", "1.1.0"]);
    expect(changesOf(missed)).toEqual([added, fix]);
  });

  it("una respuesta más nueva o más vieja no rompe la app abierta", () => {
    expect(publishedSchema.parse({ version: "abc" }).releases).toEqual([]);
    const future = publishedSchema.parse({ version: "abc", releases: [{ version: "9.0.0", date: "2030-01-01", changes: [{ kind: "otro", en: "a", es: "b" }] }] });
    expect(future.releases[0]?.changes[0]?.kind).toBe("new");
  });
});
