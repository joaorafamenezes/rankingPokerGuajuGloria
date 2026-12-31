const conexoesUsadas: string[] = [];

jest.mock("@prisma/adapter-pg", () => ({
  PrismaPg: class {
    constructor(opcoes: { connectionString: string }) {
      conexoesUsadas.push(opcoes.connectionString);
    }
  },
}));

jest.mock("@prisma/client", () => ({
  PrismaClient: class {
    async $disconnect(): Promise<void> {}
  },
}));

const URL_POOLED = "postgresql://usuario:ficticia-a@pool.exemplo.local:5432/banco";
const URL_DIRETA = "postgresql://usuario:ficticia-b@direto.exemplo.local:5432/banco";

type Ambiente = { pooled?: string; direta?: string };

async function carregarPrisma(ambiente: Ambiente) {
  jest.resetModules();
  conexoesUsadas.length = 0;
  delete process.env.DATABASE_URL_POOLED;
  delete process.env.DATABASE_URL;
  if (ambiente.pooled !== undefined) process.env.DATABASE_URL_POOLED = ambiente.pooled;
  if (ambiente.direta !== undefined) process.env.DATABASE_URL = ambiente.direta;
  return import("./prisma");
}

describe("BDD-15: conexão usada pelo Prisma em execução", () => {
  const original = { pooled: process.env.DATABASE_URL_POOLED, direta: process.env.DATABASE_URL };

  afterAll(() => {
    delete process.env.DATABASE_URL_POOLED;
    delete process.env.DATABASE_URL;
    if (original.pooled !== undefined) process.env.DATABASE_URL_POOLED = original.pooled;
    if (original.direta !== undefined) process.env.DATABASE_URL = original.direta;
  });

  it.each<[string, Ambiente, string]>([
    ["pooled A e direta B → A", { pooled: URL_POOLED, direta: URL_DIRETA }, URL_POOLED],
    ["pooled ausente e direta B → B", { direta: URL_DIRETA }, URL_DIRETA],
    ["pooled vazia e direta B → B", { pooled: "", direta: URL_DIRETA }, URL_DIRETA],
    ["pooled só com espaços e direta B → B", { pooled: "   ", direta: URL_DIRETA }, URL_DIRETA],
    ["pooled A e direta ausente → A", { pooled: URL_POOLED }, URL_POOLED],
  ])("%s", async (_nome, ambiente, esperada) => {
    const { getPrisma } = await carregarPrisma(ambiente);

    const primeira = getPrisma();
    const segunda = getPrisma();

    expect(conexoesUsadas).toEqual([esperada]);
    expect(segunda).toBe(primeira);
  });

  it("BDD-16: sem nenhuma conexão, falha citando as variáveis e sem expor valores", async () => {
    const { getPrisma } = await carregarPrisma({ pooled: "", direta: "" });

    expect(() => getPrisma()).toThrow(/DATABASE_URL_POOLED/);
    expect(() => getPrisma()).toThrow(/DATABASE_URL\b/);
    expect(conexoesUsadas).toEqual([]);
  });
});
