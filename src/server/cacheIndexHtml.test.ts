import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import request from "supertest";

jest.mock("./lib/prisma", () => ({
  getPrisma: () => ({ $queryRaw: jest.fn().mockResolvedValue([{ "?column?": 1 }]) }),
  disconnectPrisma: jest.fn(),
}));

import { createApp } from "./app";

const HTML_A = '<!doctype html><script src="/assets/index-AAAAAAAA.js"></script>';
const HTML_B = HTML_A.replace("AAAAAAAA", "BBBBBBBB");
const DATA_VERCEL = new Date("2018-10-20T00:00:00.000Z");
const DATA_HTTP = "Sat, 20 Oct 2018 00:00:00 GMT";
const ETAG_ANTIGO = 'W/"1cf-1668f272800"';
const CACHE_IMUTAVEL = "public, max-age=31536000, immutable";
const ROTAS_HTML = ["/", "/login", "/ranking", "/rota-do-spa", "/index.html"];
const ASSETS_COM_HASH = [
  "index-Cx0W4mww.js",
  "index-CHql3-zW.css",
  "image_1--AhEvslt.png",
  "radio-canada-big-latin-400-normal-C7jtk5O4.woff2",
  "icone-a-b_cD12.svg",
];

function hash(conteudo: string): string {
  return '"' + createHash("sha256").update(conteudo).digest("hex") + '"';
}

describe("Cache do frontend compilado", () => {
  let raiz: string;
  let pastaA: string;
  let pastaB: string;
  const vercelOriginal = process.env.VERCEL;

  function criarDeploy(nome: string, html: string): string {
    const pasta = path.join(raiz, nome);
    fs.mkdirSync(path.join(pasta, "assets"), { recursive: true });
    fs.writeFileSync(path.join(pasta, "index.html"), html);
    fs.utimesSync(path.join(pasta, "index.html"), DATA_VERCEL, DATA_VERCEL);
    for (const arquivo of [...ASSETS_COM_HASH, "sem-hash.js", "logo.png"]) {
      fs.writeFileSync(path.join(pasta, "assets", arquivo), "conteudo " + arquivo);
    }
    fs.writeFileSync(path.join(pasta, "outro-Cx0W4mww.js"), "fora de assets");
    return pasta;
  }

  beforeAll(() => {
    raiz = fs.mkdtempSync(path.join(os.tmpdir(), "ranking-cache-"));
    pastaA = criarDeploy("a", HTML_A);
    pastaB = criarDeploy("b", HTML_B);
  });

  beforeEach(() => {
    process.env.VERCEL = "1";
  });

  afterAll(() => {
    if (vercelOriginal === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = vercelOriginal;
    fs.rmSync(raiz, { recursive: true, force: true });
  });

  it.each(ROTAS_HTML)("BDD-01 (CA-01): %s revalida o HTML com ETag forte do conteúdo", async (rota) => {
    const resposta = await request(createApp({ webDistPath: pastaA })).get(rota);

    expect(resposta.status).toBe(200);
    expect(resposta.text).toBe(HTML_A);
    expect(resposta.headers["content-type"]).toMatch(/^text\/html/);
    expect(resposta.headers["cache-control"]).toBe("no-cache");
    expect(resposta.headers.etag).toBe(hash(HTML_A));
    expect(resposta.headers["last-modified"]).toBeUndefined();
    expect(resposta.headers["x-content-type-options"]).toBe("nosniff");
    expect(resposta.headers["content-security-policy"]).toBeDefined();
  });

  it("BDD-01 (CA-01): o ETag depende somente do conteúdo, mesmo que o arquivo mude após iniciar", async () => {
    expect(Buffer.byteLength(HTML_A)).toBe(Buffer.byteLength(HTML_B));
    const pasta = criarDeploy("mudanca", HTML_A);
    const app = createApp({ webDistPath: pasta });
    const primeira = await request(app).get("/");
    const mesmoConteudo = await request(createApp({ webDistPath: pastaA })).get("/index.html");
    expect(primeira.headers.etag).toBe(mesmoConteudo.headers.etag);

    fs.writeFileSync(path.join(pasta, "index.html"), HTML_B);
    fs.utimesSync(path.join(pasta, "index.html"), DATA_VERCEL, DATA_VERCEL);
    for (const rota of ["/ranking", "/index.html"]) {
      const nova = await request(app).get(rota);
      expect(nova.text).toBe(HTML_B);
      expect(nova.headers.etag).toBe(hash(HTML_B));
      expect(nova.headers.etag).not.toBe(primeira.headers.etag);
    }
  });

  it.each(ASSETS_COM_HASH)("BDD-02 (CA-02): /assets/%s com hash recebe cache imutável", async (arquivo) => {
    const resposta = await request(createApp({ webDistPath: pastaA })).get("/assets/" + arquivo);
    expect(resposta.status).toBe(200);
    expect(resposta.headers["cache-control"]).toBe(CACHE_IMUTAVEL);
  });

  it.each(["/assets/nao-existe-12345678.js", "/assets/nao-existe.js"])(
    "BDD-02 (CA-02): %s inexistente responde 404 sem cache imutável",
    async (rota) => {
      const resposta = await request(createApp({ webDistPath: pastaA })).get(rota);
      expect(resposta.status).toBe(404);
      expect(resposta.text).not.toContain(HTML_A);
      expect(resposta.headers["cache-control"] ?? "").not.toContain("immutable");
    },
  );

  it.each(["/assets/sem-hash.js", "/assets/logo.png", "/outro-Cx0W4mww.js"])(
    "BDD-02 (CA-02): %s não recebe cache imutável",
    async (rota) => {
      const resposta = await request(createApp({ webDistPath: pastaA })).get(rota);
      expect(resposta.status).toBe(200);
      expect(resposta.headers["cache-control"] ?? "").not.toContain("immutable");
    },
  );

  it("BDD-02 (CA-02): fora da Vercel, asset inexistente devolve HTML atualizável", async () => {
    delete process.env.VERCEL;
    const resposta = await request(createApp({ webDistPath: pastaA })).get("/assets/nao-existe-12345678.js");
    expect(resposta.status).toBe(200);
    expect(resposta.text).toBe(HTML_A);
    expect(resposta.headers["cache-control"]).toBe("no-cache");
  });

  const validadores: Array<[string, () => Record<string, string>]> = [
    ["ETag do conteúdo anterior", () => ({ "If-None-Match": hash(HTML_A) })],
    ["ETag antigo do Express", () => ({ "If-None-Match": ETAG_ANTIGO })],
    ["If-Modified-Since", () => ({ "If-Modified-Since": DATA_HTTP })],
    ["ETag antigo e If-Modified-Since", () => ({ "If-None-Match": ETAG_ANTIGO, "If-Modified-Since": DATA_HTTP })],
  ];

  describe.each(ROTAS_HTML)("BDD-03 (CA-01, CA-03): novo deploy em %s", (rota) => {
    it.each(validadores)("recebe o HTML novo com %s", async (_nome, cabecalhos) => {
      const anterior = await request(createApp({ webDistPath: pastaA })).get(rota);
      const nova = await request(createApp({ webDistPath: pastaB })).get(rota).set(cabecalhos());

      expect(nova.status).toBe(200);
      expect(nova.text).toBe(HTML_B);
      expect(nova.headers.etag).toBe(hash(HTML_B));
      expect(nova.headers.etag).not.toBe(anterior.headers.etag);
      expect(nova.headers["cache-control"]).toBe("no-cache");
      expect(nova.headers["last-modified"]).toBeUndefined();
    });

    it("recebe o HTML novo usando o ETag real do deploy anterior", async () => {
      const anterior = await request(createApp({ webDistPath: pastaA })).get(rota);
      const antigaData = anterior.headers["last-modified"] ?? DATA_HTTP;
      const nova = await request(createApp({ webDistPath: pastaB }))
        .get(rota)
        .set("If-None-Match", anterior.headers.etag)
        .set("If-Modified-Since", antigaData);

      expect(nova.status).toBe(200);
      expect(nova.text).toBe(HTML_B);
    });
  });

  it.each(ROTAS_HTML)("BDD-04 (CA-03): %s responde 304 com o ETag atual", async (rota) => {
    const app = createApp({ webDistPath: pastaB });
    const primeira = await request(app).get("/");
    const resposta = await request(app).get(rota).set("If-None-Match", primeira.headers.etag);

    expect(resposta.status).toBe(304);
    expect(resposta.headers["cache-control"]).toBe("no-cache");
    expect(resposta.headers.etag).toBe(hash(HTML_B));
    expect(resposta.headers["last-modified"]).toBeUndefined();
  });

  describe("BDD-05 (CA-04): API preservada", () => {
    it("mantém o health e seu ETag padrão", async () => {
      const resposta = await request(createApp({ webDistPath: pastaA })).get("/api/health");
      expect(resposta.status).toBe(200);
      expect(resposta.body).toMatchObject({ status: "ok", database: "up" });
      expect(resposta.headers["cache-control"]).toBeUndefined();
      expect(resposta.headers.etag).toMatch(/^W\//);
      expect(resposta.headers["last-modified"]).toBeUndefined();
    });

    it("mantém o Swagger e seus recursos", async () => {
      const app = createApp({ webDistPath: pastaA });
      const docs = await request(app).get("/api/docs/");
      expect(docs.status).toBe(200);
      expect(docs.text).toContain("swagger");

      const recurso = await request(app).get("/api/docs/swagger-ui.css");
      expect(recurso.status).toBe(200);
      expect(recurso.headers["cache-control"]).toBe("public, max-age=0");
      expect(recurso.headers.etag).toMatch(/^W\//);
      expect(recurso.headers["last-modified"]).toBeDefined();

      const spec = await request(app).get("/api/docs/openapi.json");
      expect(spec.status).toBe(200);
      expect(spec.headers.etag).toMatch(/^W\//);
    });

    it("mantém o 404 em JSON", async () => {
      const app = createApp({ webDistPath: pastaA });
      const resposta = await request(app).get("/api/nao-existe");
      expect(resposta.status).toBe(404);
      expect(resposta.body.error.code).toBe("NOT_FOUND");
      expect(resposta.headers["cache-control"]).toBeUndefined();
      expect(resposta.headers.etag).toMatch(/^W\//);
      expect(app.get("etag")).toBe("weak");
    });

    it("preserva o frontend e os cabeçalhos de segurança no vercel.json", () => {
      const config = JSON.parse(
        fs.readFileSync(path.resolve(__dirname, "../../vercel.json"), "utf8"),
      ) as { functions: Record<string, { includeFiles: string }>; headers: Array<{ headers: Array<{ key: string }> }> };
      const incluidos = config.functions["src/index.ts"].includeFiles;
      expect(incluidos).toContain("dist/web/**");
      expect(incluidos).toContain("package.json");
      expect(incluidos).toContain("swagger-ui-dist");
      const chaves = config.headers.flatMap((h) => h.headers.map((item) => item.key.toLowerCase()));
      expect(chaves).toContain("content-security-policy");
      expect(chaves).toContain("x-frame-options");
    });
  });
});
