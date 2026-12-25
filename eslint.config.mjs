import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/**
 * Reglas de arquitectura:
 * - Un módulo solo puede usar otro módulo a través de su API pública (`@/modules/<nombre>`).
 *   Importar `@/modules/<nombre>/<algo-interno>` está prohibido.
 * - Dentro de un mismo módulo se usan imports relativos.
 * - `shared/` no puede depender de ningún módulo.
 */
const config = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [".next/**", "node_modules/**", "next-env.d.ts", "public/sw.js", "coverage/**", "test-results/**"],
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/modules/*/*"],
              message: "Usá la API pública del módulo (@/modules/<nombre>), no sus archivos internos.",
            },
          ],
        },
      ],
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
    },
  },
  {
    files: ["src/shared/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [{ group: ["@/modules/*", "@/modules/**"], message: "shared/ no puede depender de módulos." }],
        },
      ],
    },
  },
];

export default config;
