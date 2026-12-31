import request from "supertest";

const queryRaw = jest.fn();

jest.mock("../lib/prisma", () => ({
  getPrisma: () => ({ $queryRaw: queryRaw }),
  disconnectPrisma: jest.fn(),
}));

import { createApp } from "../app";

describe("GET /api/health", () => {
  const app = createApp({ webDistPath: "/caminho/inexistente" });

  it("responde 200 com status ok e a versão quando o banco responde", async () => {
    queryRaw.mockResolvedValueOnce([{ "?column?": 1 }]);

    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ status: "ok", database: "up" });
    expect(response.body.version).toMatch(/^\d+\.\d+\.\d+/);
    expect(queryRaw).toHaveBeenCalledTimes(1);
  });

  it("responde 503 com status degraded quando o banco falha", async () => {
    queryRaw.mockRejectedValueOnce(new Error("conexão recusada"));

    const response = await request(app).get("/api/health");

    expect(response.status).toBe(503);
    expect(response.body).toMatchObject({ status: "degraded", database: "down" });
  });

  it("não expõe o cabeçalho x-powered-by", async () => {
    queryRaw.mockResolvedValueOnce([]);

    const response = await request(app).get("/api/health");

    expect(response.headers["x-powered-by"]).toBeUndefined();
  });
});

describe("Rotas da API inexistentes", () => {
  it("responde 404 em JSON para /api desconhecida", async () => {
    const app = createApp({ webDistPath: "/caminho/inexistente" });

    const response = await request(app).get("/api/nao-existe");

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("NOT_FOUND");
  });
});

describe("GET /api/docs", () => {
  it("serve a documentação Swagger", async () => {
    const app = createApp({ webDistPath: "/caminho/inexistente" });

    const response = await request(app).get("/api/docs/");

    expect(response.status).toBe(200);
    expect(response.text).toContain("swagger");
  });
});
