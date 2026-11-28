/**
 * Conventional Commits: <tipo>(<alcance opcional>): <descripción>
 * Ejemplos: "feat(gym): reemplazar ejercicios", "fix(hoy): racha en día liviano".
 */
const config = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "scope-enum": [
      2,
      "always",
      ["hoy", "gym", "comida", "ingles", "programacion", "progreso", "ajustes", "shared", "core", "pwa", "deps", "ci", "docs"],
    ],
    "subject-case": [0],
  },
};

export default config;
