import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const RAIZ = path.resolve(__dirname, "../..");
const SCRIPT = path.join(RAIZ, "scripts/copiar-web-para-public.mjs");

function hash(arquivo: string): string {
  return createHash("sha256").update(fs.readFileSync(arquivo)).digest("hex");
}

function listar(dir: string, base = dir): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entrada) => {
    const completo = path.join(dir, entrada.name);
    return entrada.isDirectory() ? listar(completo, base) : [path.relative(base, completo)];
  }).sort();
}

describe("Build da Vercel: cópia de dist/web para public/", () => {
  let projeto: string;

  beforeEach(() => {
    projeto = fs.mkdtempSync(path.join(os.tmpdir(), "ranking-vercel-"));
    fs.mkdirSync(path.join(projeto, "dist/web/assets"), { recursive: true });
    fs.writeFileSync(path.join(projeto, "dist/web/index.html"), "<!doctype html><title>teste</title>");
    fs.writeFileSync(path.join(projeto, "dist/web/assets/app.js"), "console.log(1)");
    fs.writeFileSync(path.join(projeto, "dist/web/assets/app.css"), "body{}");
    fs.writeFileSync(path.join(projeto, "dist/web/assets/fonte.woff2"), "fonte");
    fs.writeFileSync(path.join(projeto, "dist/web/assets/logo.png"), "png");
  });

  afterEach(() => {
    fs.rmSync(projeto, { recursive: true, force: true });
  });

  const copiar = () => spawnSync(process.execPath, [SCRIPT, projeto], { encoding: "utf8" });

  it("BDD-03: copia todo o conteúdo com hashes idênticos e remove arquivos antigos na segunda execução", () => {
    fs.mkdirSync(path.join(projeto, "public/assets"), { recursive: true });
    fs.writeFileSync(path.join(projeto, "public/assets/antigo.js"), "antigo");

    const resultado = copiar();

    expect(resultado.status).toBe(0);
    expect(listar(path.join(projeto, "public"))).toEqual(listar(path.join(projeto, "dist/web")));
    for (const arquivo of listar(path.join(projeto, "dist/web"))) {
      expect(hash(path.join(projeto, "public", arquivo))).toBe(hash(path.join(projeto, "dist/web", arquivo)));
    }
    expect(fs.existsSync(path.join(projeto, "public/assets/antigo.js"))).toBe(false);
  });

  it("BDD-04: falha com mensagem clara quando dist/web/index.html não existe", () => {
    fs.rmSync(path.join(projeto, "dist/web/index.html"));

    const resultado = copiar();

    expect(resultado.status).not.toBe(0);
    expect(resultado.stderr).toMatch(/dist\/web\/index\.html/);
    expect(fs.existsSync(path.join(projeto, "public"))).toBe(false);
  });
});
