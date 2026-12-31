import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import request from "supertest";
import { createApp } from "./app";

describe("BDD-08: arquivo estático inexistente na Vercel", () => {
  let pasta: string;
  const vercelOriginal = process.env.VERCEL;

  beforeAll(() => {
    pasta = fs.mkdtempSync(path.join(os.tmpdir(), "ranking-estatico-"));
    fs.mkdirSync(path.join(pasta, "assets"));
    fs.writeFileSync(path.join(pasta, "index.html"), "<!doctype html><title>spa</title>");
    fs.writeFileSync(path.join(pasta, "assets", "app.js"), "console.log(1)");
  });

  afterAll(() => {
    if (vercelOriginal === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = vercelOriginal;
    fs.rmSync(pasta, { recursive: true, force: true });
  });

  it("na Vercel, GET /assets/nao-existe.js responde 404 sem o index.html", async () => {
    process.env.VERCEL = "1";
    const resposta = await request(createApp({ webDistPath: pasta })).get("/assets/nao-existe.js");
    expect(resposta.status).toBe(404);
    expect(resposta.text).not.toContain("<title>spa</title>");
  });

  it("na Vercel, páginas sem extensão continuam recebendo o index.html", async () => {
    process.env.VERCEL = "1";
    const app = createApp({ webDistPath: pasta });
    for (const rota of ["/login", "/ranking", "/endereco-inexistente", "/ranking/"]) {
      const resposta = await request(app).get(rota);
      expect(resposta.status).toBe(200);
      expect(resposta.text).toContain("<title>spa</title>");
    }
  });

  it("fora da Vercel, o fallback local continua genérico", async () => {
    delete process.env.VERCEL;
    const resposta = await request(createApp({ webDistPath: pasta })).get("/assets/nao-existe.js");
    expect(resposta.status).toBe(200);
    expect(resposta.text).toContain("<title>spa</title>");
  });
});
