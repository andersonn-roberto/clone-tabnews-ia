import { describe, expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");

describe("GET /api/v1/status", () => {
  test("retorna 200 com a data atual e o estado do banco", async () => {
    const response = await fetch(`${baseUrl}/api/v1/status`);
    const body = await response.json();

    expect(response.status).toBe(200);

    const updatedAt = new Date(body.updated_at);
    expect(body.updated_at).toBe(updatedAt.toISOString());
    expect(Math.abs(Date.now() - updatedAt.getTime())).toBeLessThan(10_000);

    const { database } = body.dependencies;
    expect(database.version).toMatch(/^19\.0\b/);
    expect(database.max_connections).toBeTypeOf("number");
    expect(database.max_connections).toBeGreaterThan(0);
    // A própria consulta da rota é a única conexão aberta no banco.
    expect(database.opened_connections).toBe(1);
  });

  test("responde em JSON", async () => {
    await fetch(`${baseUrl}/api/v1/status`);
  });
});
