import { spawnSync } from "node:child_process";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import request from "supertest";

const RAIZ = path.resolve(__dirname, "../..");

function lerJson<T>(arquivo: string): T {
  return JSON.parse(fs.readFileSync(path.join(RAIZ, arquivo), "utf8")) as T;
}

describe("BDD-01: entrada da Vercel (src/index.ts)", () => {
  it("exporta o app Express por padrão, sem abrir porta", async () => {
    const listenSpy = jest.spyOn(http.Server.prototype, "listen");
    const modulo = await import(path.join(RAIZ, "src/index.ts"));
    const app = modulo.default;
    // O próprio Supertest abre uma porta efêmera ao enviar a requisição; por isso a checagem é feita antes dela.
    expect(listenSpy).not.toHaveBeenCalled();

    const response = await request(app).get("/api/docs/openapi.json");

    expect(response.status).toBe(200);
    expect(response.body.openapi).toBe("3.0.3");
    listenSpy.mockRestore();
  });

  it("não registra manipuladores de encerramento nem executa migrações", () => {
    const fonte = fs.readFileSync(path.join(RAIZ, "src/index.ts"), "utf8");
    expect(fonte).not.toMatch(/listen\s*\(/);
    expect(fonte).not.toMatch(/process\.on\s*\(/);
    expect(fonte).not.toMatch(/migrate/);
  });

  it("mantém dist/server.js como saída do build do servidor e verifica os tipos da entrada", () => {
    const tsconfig = lerJson<{ compilerOptions: { rootDir: string; outDir: string }; include: string[] }>("tsconfig.server.json");
    expect(tsconfig.compilerOptions.rootDir).toBe("./src/server");
    expect(tsconfig.compilerOptions.outDir).toBe("./dist");

    const pkg = lerJson<{ scripts: Record<string, string> }>("package.json");
    expect(pkg.scripts.start).toBe("node dist/server.js");
    expect(pkg.scripts["typecheck:vercel"]).toMatch(/tsconfig\.vercel\.json/);
    expect(pkg.scripts.build).toMatch(/typecheck:vercel/);

    const resultado = spawnSync("npx", ["tsc", "-p", "tsconfig.vercel.json"], { cwd: RAIZ, encoding: "utf8" });
    expect(resultado.stdout + resultado.stderr).toBe("");
    expect(resultado.status).toBe(0);
  });
});

describe("BDD-02: Node 22 na Vercel", () => {
  it("fixa engines.node em 22.x no package.json e no lock", () => {
    const pkg = lerJson<{ engines: { node: string } }>("package.json");
    const lock = lerJson<{ packages: Record<string, { engines?: { node?: string } }> }>("package-lock.json");
    expect(pkg.engines.node).toBe("22.x");
    expect(lock.packages[""].engines?.node).toBe("22.x");
  });

  it("mantém o CI no Node 22", () => {
    const ci = fs.readFileSync(path.join(RAIZ, ".github/workflows/ci.yml"), "utf8");
    expect(ci).toMatch(/node-version:\s*22/);
  });
});

interface VercelJson {
  framework?: string;
  buildCommand?: string;
  functions?: Record<string, { includeFiles?: string | string[] }>;
  rewrites?: { source: string; destination: string }[];
  headers?: { source: string; headers: { key: string; value: string }[] }[];
}

describe("Configuração da Vercel (vercel.json)", () => {
  const config = (): VercelJson => lerJson<VercelJson>("vercel.json");

  it("CA-03: usa o framework express e o build próprio da Vercel", () => {
    expect(config().framework).toBe("express");
    expect(config().buildCommand).toBe("npm run build:vercel");
    const pkg = lerJson<{ scripts: Record<string, string> }>("package.json");
    expect(pkg.scripts["build:vercel"]).toBeDefined();
    expect(pkg.scripts.build).toMatch(/prisma generate|prisma:generate/);
    expect(pkg.scripts["build:vercel"]).not.toMatch(/migrate|db push|seed/);
  });

  it("CA-08: inclui o index.html, o package.json e o swagger-ui-dist na função src/index.ts", () => {
    const fn = config().functions?.["src/index.ts"];
    expect(fn).toBeDefined();
    const include = ([] as string[]).concat(fn?.includeFiles ?? []);
    expect(include.some((g) => g.includes("dist/web/**"))).toBe(true);
    expect(include.some((g) => g.includes("swagger-ui-dist"))).toBe(true);
    expect(include.some((g) => g.includes("package.json"))).toBe(true);
  });

  it("CA-13: nenhum script de instalação ou build executa migração ou seed", () => {
    const pkg = lerJson<{ scripts: Record<string, string> }>("package.json");
    for (const nome of ["build", "build:vercel", "postinstall", "preinstall", "install", "prepare", "vercel-build"]) {
      const comando = pkg.scripts[nome];
      if (comando) {
        expect(comando).not.toMatch(/migrate|db push|db seed|seed/);
      }
    }
    expect(pkg.scripts["vercel-build"]).toBeUndefined();
  });
});

describe("BDD-05: artefatos gerados ignorados", () => {
  it("ignora public/, .vercel/ e .env, mantendo .env.example versionado", () => {
    for (const arquivo of ["public/index.html", ".vercel/output/config.json", ".env"]) {
      const resultado = spawnSync("git", ["check-ignore", "-q", arquivo], { cwd: RAIZ });
      expect({ arquivo, ignorado: resultado.status === 0 }).toEqual({ arquivo, ignorado: true });
    }
    const exemplo = spawnSync("git", ["check-ignore", "-q", ".env.example"], { cwd: RAIZ });
    expect(exemplo.status).not.toBe(0);
    const rastreados = spawnSync("git", ["ls-files", ".env.example"], { cwd: RAIZ, encoding: "utf8" });
    expect(rastreados.stdout.trim()).toBe(".env.example");
  });

  it("o lint ignora public/", () => {
    const eslint = fs.readFileSync(path.join(RAIZ, "eslint.config.mjs"), "utf8");
    expect(eslint).toMatch(/public\/\*\*/);
  });
});
