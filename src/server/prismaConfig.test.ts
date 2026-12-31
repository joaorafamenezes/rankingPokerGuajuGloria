import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const RAIZ = path.resolve(__dirname, "../..");
const URL_POOLED = "postgresql://usuario:ficticia-a@pool.exemplo.local:5432/banco";
const URL_DIRETA = "postgresql://usuario:ficticia-b@direto.exemplo.local:5432/banco";

function lerUrlDeMigracao(ambiente: Record<string, string>): string {
  const env: NodeJS.ProcessEnv = { ...process.env, DOTENV_CONFIG_PATH: path.join(RAIZ, ".env.inexistente-teste") };
  delete env.DATABASE_URL;
  delete env.DATABASE_URL_POOLED;
  Object.assign(env, ambiente);
  const codigo = "import c from './prisma.config.ts'; process.stdout.write(JSON.stringify(c.datasource?.url ?? null));";
  const resultado = spawnSync(path.join(RAIZ, "node_modules/.bin/tsx"), ["-e", codigo], { cwd: RAIZ, env, encoding: "utf8" });
  if (resultado.status !== 0) throw new Error(resultado.stderr);
  return JSON.parse(resultado.stdout) as string;
}

describe("BDD-17: migrações usam somente a conexão direta", () => {
  it("usa DATABASE_URL mesmo com DATABASE_URL_POOLED definida", () => {
    expect(lerUrlDeMigracao({ DATABASE_URL_POOLED: URL_POOLED, DATABASE_URL: URL_DIRETA })).toBe(URL_DIRETA);
  });

  it("não passa a usar DATABASE_URL_POOLED quando DATABASE_URL está ausente", () => {
    expect(lerUrlDeMigracao({ DATABASE_URL_POOLED: URL_POOLED })).not.toBe(URL_POOLED);
  });

  it("não usa directUrl no schema", () => {
    const schema = fs.readFileSync(path.join(RAIZ, "prisma/schema.prisma"), "utf8");
    expect(schema).not.toMatch(/directUrl/);
  });
});
