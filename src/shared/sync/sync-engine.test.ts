import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppDatabase, setDbForTesting, type StoredRecord } from "../infrastructure/db";
import { NATURAL_KEYS } from "./natural-keys";
import type { PullResult, PushResult, SyncApi, SyncChange } from "./sync-api";
import { SEED_KEYS } from "../infrastructure/meta";
import { clearLocalData, SyncEngine } from "./sync-engine";

/** Servidor de mentira con las mismas reglas que la API: gana el último modificado y las claves naturales. */
class FakeServer implements SyncApi {
  rows = new Map<string, { type: string; record: StoredRecord; version: number }>();
  version = 0;
  /** Tipos que esta "versión" del servidor todavía no conoce. */
  unknownTypes = new Set<string>();

  async push(changes: SyncChange[]): Promise<PushResult[]> {
    return changes.map(({ type, record }) => {
      if (this.unknownTypes.has(type)) return { type, id: record.id, status: "rejected" };
      const key = `${type}:${record.id}`;
      const current = this.rows.get(key);
      if (current && current.record.updatedAt >= record.updatedAt) return { type, id: record.id, status: current.record.updatedAt === record.updatedAt ? "unchanged" : "stale" };
      const keyOf = NATURAL_KEYS[type as keyof typeof NATURAL_KEYS];
      const rival = keyOf && [...this.rows.values()].find((r) => r.type === type && r.record.id !== record.id && keyOf(r.record) === keyOf(record));
      if (rival) return { type, id: record.id, status: "superseded" };
      this.rows.set(key, { type, record: { ...record }, version: ++this.version });
      return { type, id: record.id, status: "applied" };
    });
  }

  async pull(since: number, limit: number): Promise<PullResult> {
    const changes = [...this.rows.values()].filter((r) => r.version > since).sort((a, b) => a.version - b.version);
    const page = changes.slice(0, limit);
    return {
      changes: page.map((r) => ({ type: r.type, record: { ...r.record }, serverVersion: r.version })),
      cursor: page.at(-1)?.version ?? since,
      hasMore: changes.length > limit,
    };
  }
}

const word = (id: string, text: string, updatedAt: string): StoredRecord => ({ id, word: text, createdAt: updatedAt, updatedAt, deletedAt: null });
const device = (server: SyncApi, userId = "u1") => {
  const db = new AppDatabase(`test-${crypto.randomUUID()}`);
  const onRemoteChanges = vi.fn();
  const engine = new SyncEngine({ db, api: server, userId, onRemoteChanges, debounceMs: 60_000 });
  return { db, engine, onRemoteChanges };
};

describe("sincronización", () => {
  let server: FakeServer;
  beforeEach(() => {
    server = new FakeServer();
  });

  it("la primera vez con la cuenta vacía, sube lo que ya había en el dispositivo", async () => {
    const a = device(server);
    setDbForTesting(a.db);
    await a.db.words.put(word("w1", "throughput", "2026-11-01T10:00:00.000Z"));
    await a.engine.prepare();
    await a.engine.syncNow();
    expect([...server.rows.keys()]).toEqual(["words:w1"]);
    expect(await a.engine.countPending()).toBe(0);
  });

  it("la primera vez con una cuenta que ya tiene datos, el dispositivo se queda con los de la cuenta", async () => {
    await server.push([{ type: "words", record: word("w1", "throughput", "2026-11-01T10:00:00.000Z") }]);
    const b = device(server);
    await b.db.words.put(word("local", "de ejemplo", "2026-11-29T10:00:00.000Z"));
    await b.engine.prepare();
    await b.engine.syncNow();
    expect((await b.db.words.toArray()).map((w) => w.id)).toEqual(["w1"]);
    expect(server.rows.has("words:local")).toBe(false);
  });

  it("lo que se anota en un dispositivo llega al otro", async () => {
    const a = device(server);
    const b = device(server);
    await a.engine.prepare();
    await b.engine.prepare();
    await a.db.words.put(word("w1", "bottleneck", "2026-11-29T10:00:00.000Z"));
    await a.engine.syncNow();
    await b.engine.syncNow();
    expect((await b.db.words.get("w1"))?.word).toBe("bottleneck");
    expect(b.onRemoteChanges).toHaveBeenCalled();
    expect(await b.engine.countPending()).toBe(0);
  });

  it("si el mismo dato cambió en los dos, gana el último modificado", async () => {
    const a = device(server);
    const b = device(server);
    await a.engine.prepare();
    await b.engine.prepare();
    await a.db.words.put(word("w1", "viejo", "2026-11-29T10:00:00.000Z"));
    await a.engine.syncNow();
    await b.engine.syncNow();

    await b.db.words.put({ ...word("w1", "de B, más nuevo", "2026-11-29T12:00:00.000Z") });
    await a.db.words.put({ ...word("w1", "de A, más viejo", "2026-11-29T11:00:00.000Z") });
    await b.engine.syncNow();
    await a.engine.syncNow();
    expect((await a.db.words.get("w1"))?.word).toBe("de B, más nuevo");
    expect(server.rows.get("words:w1")?.record.word).toBe("de B, más nuevo");
  });

  it("un registro único por día creado en los dos dispositivos termina siendo uno solo", async () => {
    const a = device(server);
    const b = device(server);
    await a.engine.prepare();
    await b.engine.prepare();
    const log = (id: string, at: string): StoredRecord => ({ id, date: "2026-11-30", doneBlockIds: [], createdAt: at, updatedAt: at, deletedAt: null });
    await a.db.dayLogs.put(log("a", "2026-11-30T08:00:00.000Z"));
    await b.db.dayLogs.put(log("b", "2026-11-30T09:00:00.000Z"));
    await a.engine.syncNow();
    await b.engine.syncNow();
    expect((await b.db.dayLogs.toArray()).map((d) => d.id)).toEqual(["a"]);
  });

  it("al entrar a una cuenta con datos, no se vuelven a crear los datos de fábrica", async () => {
    await server.push([{ type: "words", record: word("w1", "throughput", "2026-11-01T10:00:00.000Z") }]);
    const b = device(server);
    await b.engine.prepare();
    for (const key of Object.values(SEED_KEYS)) expect((await b.db.meta.get(key))?.value).toBe(true);
  });

  it("con una cuenta vacía, los datos de fábrica se crean normalmente", async () => {
    const a = device(server);
    await a.engine.prepare();
    for (const key of Object.values(SEED_KEYS)) expect(await a.db.meta.get(key)).toBeUndefined();
  });

  it("lo hecho en aprendizaje el mismo día en dos dispositivos queda una sola vez", async () => {
    const a = device(server);
    const b = device(server);
    await a.engine.prepare();
    await b.engine.prepare();
    const log = (id: string, at: string): StoredRecord => ({ id, date: "2026-12-16", target: "project", refId: "p1", createdAt: at, updatedAt: at, deletedAt: null });
    await a.db.studyLogs.put(log("a", "2026-12-16T10:00:00.000Z"));
    await b.db.studyLogs.put(log("b", "2026-12-16T11:00:00.000Z"));
    await a.engine.syncNow();
    await b.engine.syncNow();
    expect((await b.db.studyLogs.toArray()).map((d) => d.id)).toEqual(["a"]);
  });

  it("lo que la API rechaza queda pendiente y se sube cuando la API lo acepta", async () => {
    const a = device(server);
    await a.engine.prepare();
    server.unknownTypes.add("projects");
    const project: StoredRecord = { id: "p1", name: "Juntada", position: 0, createdAt: "2026-12-16T10:00:00.000Z", updatedAt: "2026-12-16T10:00:00.000Z", deletedAt: null };
    await a.db.projects.put(project);
    await a.engine.syncNow();
    expect(await a.engine.countPending()).toBe(1);

    server.unknownTypes.clear();
    await a.engine.syncNow();
    expect(server.rows.has("projects:p1")).toBe(true);
    expect(await a.engine.countPending()).toBe(0);
  });

  it("sin conexión, los cambios quedan pendientes y se suben después", async () => {
    const a = device(server);
    await a.engine.prepare();
    const push = vi.spyOn(server, "push").mockRejectedValueOnce(new (await import("./sync-api")).OfflineError("sin red"));
    await a.db.words.put(word("w1", "latency", "2026-11-29T10:00:00.000Z"));
    await a.engine.syncNow();
    expect(await a.engine.countPending()).toBe(1);
    push.mockRestore();
    await a.engine.syncNow();
    expect(await a.engine.countPending()).toBe(0);
    expect(server.rows.has("words:w1")).toBe(true);
  });

  it("al entrar con otra cuenta se borran los datos de la anterior", async () => {
    const a = device(server, "u1");
    await a.engine.prepare();
    await a.db.words.put(word("w1", "mía", "2026-11-29T10:00:00.000Z"));
    const other = new SyncEngine({ db: a.db, api: new FakeServer(), userId: "u2", onRemoteChanges: () => {}, debounceMs: 60_000 });
    await other.prepare();
    expect(await a.db.words.count()).toBe(0);
  });

  it("cerrar sesión deja el dispositivo vacío", async () => {
    const a = device(server);
    await a.db.words.put(word("w1", "algo", "2026-11-29T10:00:00.000Z"));
    await clearLocalData(a.db);
    expect(await a.db.words.count()).toBe(0);
    expect(await a.db.meta.count()).toBe(0);
  });
});
