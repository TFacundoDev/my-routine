import { describe, expect, it } from "vitest";
import type { Rank } from "@/shared/access";
import { filterAccounts, overview, type Account } from "./accounts";

const account = (name: string, rank: Rank, createdAt: string, lastSeenAt: string | null): Account => ({
  id: name,
  email: `${name}@x.com`,
  rank,
  owner: false,
  createdAt,
  lastSeenAt,
});
const accounts = [
  account("facu", "admin", "2026-12-01T10:00:00.000Z", "2026-12-30T10:00:00.000Z"),
  account("ana", "plus", "2026-12-28T10:00:00.000Z", null),
  account("Beto", "basic", "2026-12-10T10:00:00.000Z", "2026-12-15T10:00:00.000Z"),
];

describe("panel de administración", () => {
  it("cuenta las nuevas y las activas de la última semana, y cuántas hay de cada rango", () => {
    expect(overview(accounts, new Date("2026-12-30T12:00:00.000Z"))).toEqual({ total: 3, fresh: 1, active: 1, byRank: { admin: 1, plus: 1, basic: 1 } });
  });

  it("filtra por rango y por mail, con las usadas hace menos primero", () => {
    expect(filterAccounts(accounts, null, "").map((a) => a.id)).toEqual(["facu", "Beto", "ana"]);
    expect(filterAccounts(accounts, "plus", "").map((a) => a.id)).toEqual(["ana"]);
    expect(filterAccounts(accounts, null, "bét").map((a) => a.id)).toEqual(["Beto"]);
  });
});
