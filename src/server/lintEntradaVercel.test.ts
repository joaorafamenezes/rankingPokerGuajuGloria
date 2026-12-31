import { spawnSync } from "node:child_process";
import path from "node:path";

const RAIZ = path.resolve(__dirname, "../..");
const ESLINT = path.join(RAIZ, "node_modules/eslint/bin/eslint.js");

interface ResultadoLint {
  messages: { ruleId: string | null; message: string; severity: number }[];
}

function analisar(codigo: string) {
  const resultado = spawnSync(
    process.execPath,
    [ESLINT, "--stdin", "--stdin-filename", "src/index.ts", "--format", "json"],
    { cwd: RAIZ, encoding: "utf8", input: codigo },
  );
  const saida = JSON.parse(resultado.stdout) as ResultadoLint[];
  return { status: resultado.status, mensagens: saida.flatMap((item) => item.messages) };
}

describe("CA-01 / BUG-01: lint da entrada da Vercel", () => {
  it("analisa src/index.ts sem ignorar o arquivo", () => {
    const resultado = spawnSync(process.execPath, [ESLINT, "src/index.ts"], { cwd: RAIZ, encoding: "utf8" });
    expect(resultado.stdout + resultado.stderr).not.toMatch(/File ignored/);
    expect(resultado.status).toBe(0);
  });

  it("acusa violações do servidor em src/index.ts", () => {
    const { status, mensagens } = analisar("var violacao = 1;\nexport default violacao;\n");
    expect(status).toBe(1);
    expect(mensagens.map((m) => m.ruleId)).toContain("no-var");
  });

  it("inclui src/index.ts na verificação de tipos", () => {
    const resultado = spawnSync(
      process.execPath,
      [path.join(RAIZ, "node_modules/typescript/bin/tsc"), "-p", "tsconfig.vercel.json", "--listFilesOnly"],
      { cwd: RAIZ, encoding: "utf8" },
    );
    expect(resultado.status).toBe(0);
    expect(resultado.stdout.split("\n")).toContain(path.join(RAIZ, "src/index.ts"));
  });
});
