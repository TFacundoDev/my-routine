import { defineConfig, devices } from "@playwright/test";

const PORT = 3210;

/**
 * Tests de pantallas: abren la app en un navegador de verdad, en celular y en compu.
 * Corren sin cuentas ni sincronización, así que nunca tocan datos reales.
 */
export default defineConfig({
  testDir: "./e2e",
  outputDir: "./test-results",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    // El idioma del navegador es el que toma la app al abrirse; los tests en español lo cambian.
    locale: "en-US",
    timezoneId: "America/Argentina/Buenos_Aires",
    serviceWorkers: "block",
    trace: "retain-on-failure",
  },
  projects: [
    // 360 px de ancho: el celular más angosto que se quiere cubrir.
    { name: "celular", use: { ...devices["Pixel 7"], viewport: { width: 360, height: 780 } } },
    { name: "compu", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: `pnpm build && pnpm start -p ${PORT}`,
    url: `http://localhost:${PORT}/hoy`,
    timeout: 180_000,
    reuseExistingServer: false,
    // Con una versión puesta, la app pregunta si hay una nueva, como en la publicada.
    env: { NEXT_PUBLIC_SYNC: "off", APP_VERSION: "e2e" },
  },
});
