import { z } from "zod";
import { LANGUAGES, type Language } from "@/shared/i18n";

/** new = algo que antes no estaba · better = algo que mejoró · fix = algo que andaba mal. */
export const CHANGE_KINDS = ["new", "better", "fix"] as const;
export type ChangeKind = (typeof CHANGE_KINDS)[number];

export type Change = { kind: ChangeKind } & Record<Language, string>;

/** Una versión publicada y lo que trae, contado para quien usa la app. */
export interface Release {
  /** Tres números: grande.novedades.arreglos (versionado semántico). */
  version: string;
  /** "2026-12-26" */
  date: string;
  changes: Change[];
}

/** Lo que responde /api/version. La app abierta puede ser más vieja que la publicada: lo que no conoce no la rompe. */
export const publishedSchema = z.object({
  version: z.string(),
  releases: z
    .array(
      z.object({
        version: z.string(),
        date: z.string(),
        changes: z.array(z.object({ kind: z.enum(CHANGE_KINDS).catch("new"), ...(Object.fromEntries(LANGUAGES.map((l) => [l, z.string()])) as Record<Language, z.ZodString>) })),
      }),
    )
    .catch([]),
});

/** Positivo si `a` es más nueva que `b`. Compara números: 1.10.0 va después de 1.9.0. */
export function compareVersions(a: string, b: string): number {
  const [x, y] = [a, b].map((v) => v.split(".").map(Number));
  for (let i = 0; i < 3; i++) {
    const diff = (x?.[i] ?? 0) - (y?.[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

/** Las versiones que salieron después de `version`. */
export const releasesAfter = (releases: readonly Release[], version: string): Release[] => releases.filter((r) => compareVersions(r.version, version) > 0);

/** Todos los cambios juntos: primero lo nuevo, después lo que mejoró y al final los arreglos. */
export const changesOf = (releases: readonly Release[]): Change[] => CHANGE_KINDS.flatMap((kind) => releases.flatMap((r) => r.changes.filter((c) => c.kind === kind)));
