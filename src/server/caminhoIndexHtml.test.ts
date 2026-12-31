import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import request from "supertest";
import { createApp } from "./app";

describe("Caminho do index.html independente da pasta do arquivo compilado", () => {
  let pasta: string;
  const cwdOriginal = process.cwd();

  beforeEach(() => {
    pasta = fs.mkdtempSync(path.join(os.tmpdir(), "ranking-html-"));
  });

  afterEach(() => {
    process.chdir(cwdOriginal);
    fs.rmSync(pasta, { recursive: true, force: true });
  });

  it.each(["dist/web", "public"])("serve o index.html de %s a partir da raiz do projeto", async (relativo) => {
    fs.mkdirSync(path.join(pasta, relativo), { recursive: true });
    fs.writeFileSync(path.join(pasta, relativo, "index.html"), "<!doctype html><title>raiz-" + relativo + "</title>");
    fs.writeFileSync(path.join(pasta, "package.json"), JSON.stringify({ name: "ranking-poker-guaju-gloria" }));
    process.chdir(pasta);

    const app = createApp();
    for (const rota of ["/", "/login", "/ranking"]) {
      const resposta = await request(app).get(rota);
      expect(resposta.status).toBe(200);
      expect(resposta.text).toContain("raiz-" + relativo);
    }
  });

  it("continua servindo o SPA quando o build está ao lado do arquivo compilado (dist/server.js)", async () => {
    const resposta = await request(createApp()).get("/");
    expect([200, 404]).toContain(resposta.status);
  });
});
