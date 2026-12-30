import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiClient, DailyLimitError, OfflineError } from "./api-client";

const client = new ApiClient("https://api.test", () => Promise.resolve("token"));
const answer = (status: number, body: unknown) => vi.stubGlobal("fetch", () => Promise.resolve(new Response(JSON.stringify(body), { status })));

afterEach(() => vi.unstubAllGlobals());

describe("respuestas de la API", () => {
  it("el límite del día se distingue de demasiados pedidos por minuto, que se reintenta", async () => {
    answer(429, { type: "daily-limit" });
    await expect(client.request("/x")).rejects.toBeInstanceOf(DailyLimitError);
    answer(429, { type: "about:blank" });
    await expect(client.request("/x")).rejects.toBeInstanceOf(OfflineError);
  });
});
