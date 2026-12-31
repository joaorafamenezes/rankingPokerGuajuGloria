import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const RAIZ = path.resolve(__dirname, "../..");

interface Resposta {
  status: number;
  tipo: string;
  corpoBase64: string;
}

const FRONTEND: Record<string, Buffer> = {
  "index.html": Buffer.from(
    '<!doctype html><html><head><link rel="stylesheet" href="/assets/app-123.css"><script type="module" src="/assets/app-123.js"></script></head><body><div id="root"></div></body></html>',
  ),
  "assets/app-123.js": Buffer.from('console.log("frontend");'),
  "assets/app-123.css": Buffer.from("body { background: url(/assets/foto-123.png); }"),
  "assets/foto-123.png": Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]),
  "assets/fonte-123.woff2": Buffer.from("wOF2-fonte-sintetica"),
};

const TIPOS: Record<string, RegExp> = {
  ".js": /^(application|text)\/javascript\b/,
  ".css": /^text\/css\b/,
  ".png": /^image\/png\b/,
  ".woff2": /^font\/woff2\b/,
};

function gravar(base: string, relativo: string, conteudo: string | Buffer): void {
  const arquivo = path.join(base, relativo);
  fs.mkdirSync(path.dirname(arquivo), { recursive: true });
  fs.writeFileSync(arquivo, conteudo);
}

function listar(base: string, dir = base): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entrada) => {
    const completo = path.join(dir, entrada.name);
    return entrada.isDirectory() ? listar(base, completo) : [path.relative(base, completo).split(path.sep).join("/")];
  });
}

function expandir(glob: string): string[] {
  const inicio = glob.indexOf("{");
  if (inicio === -1) return [glob];
  const fim = glob.indexOf("}", inicio);
  return glob
    .slice(inicio + 1, fim)
    .split(",")
    .flatMap((parte) => expandir(glob.slice(0, inicio) + parte + glob.slice(fim + 1)));
}

const matchesGlob = (path as typeof path & { matchesGlob(p: string, glob: string): boolean }).matchesGlob;

describe("CA-06 / BDD-06: arquivos do frontend em um deploy limpo na Vercel", () => {
  let temp: string;
  let funcao: string;
  let incluidos: string[];
  let respostas: Record<string, Resposta>;

  beforeAll(() => {
    temp = fs.mkdtempSync(path.join(os.tmpdir(), "ranking-deploy-limpo-"));
    const projeto = path.join(temp, "projeto");
    funcao = path.join(temp, "funcao");
    fs.mkdirSync(funcao);

    // Deploy limpo: antes do build não existe public/, e a CDN começa vazia.
    const arquivosAntesDoBuild = listar(projeto);
    expect(arquivosAntesDoBuild).toEqual([]);

    for (const [nome, conteudo] of Object.entries(FRONTEND)) gravar(projeto, "dist/web/" + nome, conteudo);
    gravar(projeto, "dist/server.js", "// servidor local");
    gravar(projeto, "package.json", fs.readFileSync(path.join(RAIZ, "package.json")));
    gravar(projeto, ".env", "DATABASE_URL=ficticia");
    gravar(projeto, ".env.production", "DATABASE_URL=ficticia");
    gravar(projeto, "prisma/schema.prisma", "// schema");
    gravar(projeto, "node_modules/swagger-ui-dist/swagger-ui.css", "body{}");
    gravar(projeto, "node_modules/outra-dependencia/index.js", "// outra");

    const config = JSON.parse(fs.readFileSync(path.join(RAIZ, "vercel.json"), "utf8")) as {
      buildCommand: string;
      functions: Record<string, { includeFiles?: string | string[]; excludeFiles?: string | string[] }>;
    };
    const pkg = JSON.parse(fs.readFileSync(path.join(RAIZ, "package.json"), "utf8")) as { scripts: Record<string, string> };
    const comando = pkg.scripts[config.buildCommand.replace(/^npm run /, "")] ?? config.buildCommand;

    // Se o build copiar arquivos para public/, eles surgem depois da escolha dos arquivos da CDN.
    if (comando.includes("copiar:web")) {
      for (const [nome, conteudo] of Object.entries(FRONTEND)) gravar(projeto, "public/" + nome, conteudo);
    }

    const fn = config.functions["src/index.ts"];
    const incluir = ([] as string[]).concat(fn.includeFiles ?? []).flatMap(expandir);
    const excluir = ([] as string[]).concat(fn.excludeFiles ?? []).flatMap(expandir);
    incluidos = listar(projeto).filter(
      (arquivo) => incluir.some((g) => matchesGlob(arquivo, g)) && !excluir.some((g) => matchesGlob(arquivo, g)),
    );
    for (const arquivo of incluidos) gravar(funcao, arquivo, fs.readFileSync(path.join(projeto, arquivo)));

    // A partir daqui, o projeto de origem é descartado: só a função empacotada pode responder.
    fs.rmSync(projeto, { recursive: true, force: true });

    const html = fs.readFileSync(path.join(funcao, "dist/web/index.html"), "utf8");
    const referenciados = [...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((m) => m[1]);
    const rotas = [
      ...new Set([
        ...referenciados,
        ...Object.keys(FRONTEND).filter((n) => n !== "index.html").map((n) => "/" + n),
        "/",
        "/login",
        "/ranking",
        "/api/nao-existe",
        "/assets/nao-existe.js",
        "/.env",
      ]),
    ];

    const codigo = [
      
      
      "const request = require(process.argv[2]);",
      "const { createApp } = require(process.argv[3]);",
      "const app = createApp();",
      "(async () => {",
      "  const saida = {};",
      "  for (const rota of JSON.parse(process.argv[4])) {",
      "    const r = await request(app).get(rota).buffer(true).parse((res, cb) => {",
      "      const partes = [];",
      "      res.on('data', (p) => partes.push(p));",
      "      res.on('end', () => cb(null, Buffer.concat(partes)));",
      "    });",
      "    saida[rota] = { status: r.status, tipo: r.headers['content-type'] || '', corpoBase64: r.body.toString('base64') };",
      "  }",
      "  process.stdout.write('@@RESULTADO@@' + JSON.stringify(saida));",
      "})().catch((e) => { console.error(e); process.exit(1); });",
    ].join("\n");

    const env: NodeJS.ProcessEnv = { ...process.env, NODE_ENV: "test", VERCEL: "1", LOG_LEVEL: "silent" };
    delete env.DATABASE_URL;
    delete env.DATABASE_URL_POOLED;
    const resultado = spawnSync(
      process.execPath,
      [
        "--require", require.resolve("tsx/cjs"), "-e",
        codigo,
        "tsx",
        path.join(RAIZ, "node_modules/supertest"),
        path.join(RAIZ, "src/server/app.ts"),
        JSON.stringify(rotas),
      ],
      { cwd: funcao, env, encoding: "utf8" },
    );
    if (resultado.status !== 0) throw new Error(resultado.stderr || resultado.stdout);
    respostas = JSON.parse(resultado.stdout.split("@@RESULTADO@@")[1]) as Record<string, Resposta>;
  }, 30000);

  afterAll(() => {
    if (temp) fs.rmSync(temp, { recursive: true, force: true });
  });

  it.each(["assets/app-123.js", "assets/app-123.css", "assets/foto-123.png", "assets/fonte-123.woff2"])(
    "serve /%s com 200, Content-Type correto e conteúdo idêntico",
    (nome) => {
      const r = respostas["/" + nome];
      expect({ arquivo: "/" + nome, status: r.status }).toEqual({ arquivo: "/" + nome, status: 200 });
      expect(r.tipo).toMatch(TIPOS[path.extname(nome)]);
      expect(Buffer.from(r.corpoBase64, "base64").equals(FRONTEND[nome])).toBe(true);
    },
  );

  it.each(["/", "/login", "/ranking"])("serve o index.html em %s", (rota) => {
    expect(respostas[rota].status).toBe(200);
    expect(Buffer.from(respostas[rota].corpoBase64, "base64").equals(FRONTEND["index.html"])).toBe(true);
  });

  it("mantém o 404 em JSON da API e o 404 de arquivo inexistente", () => {
    const api = respostas["/api/nao-existe"];
    expect(api.status).toBe(404);
    expect(api.tipo).toMatch(/^application\/json/);
    expect(JSON.parse(Buffer.from(api.corpoBase64, "base64").toString()).error.code).toBe("NOT_FOUND");

    const ausente = respostas["/assets/nao-existe.js"];
    expect(ausente.status).toBe(404);
    expect(Buffer.from(ausente.corpoBase64, "base64").equals(FRONTEND["index.html"])).toBe(false);
    expect(respostas["/.env"].status).toBe(404);
  });

  it("empacota uma única cópia do frontend, o package.json e o Swagger, sem .env nem outros arquivos", () => {
    const permitidos = new Set([...Object.keys(FRONTEND).map((n) => "dist/web/" + n), "package.json", "node_modules/swagger-ui-dist/swagger-ui.css"]);
    expect(incluidos.filter((arquivo) => !permitidos.has(arquivo))).toEqual([]);
    expect([...incluidos].sort()).toEqual([...permitidos].sort());
  });
});
