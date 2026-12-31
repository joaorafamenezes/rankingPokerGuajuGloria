import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

declare global {
  var __rankingPokerPrisma__: PrismaClient | undefined;
}

let client: PrismaClient | undefined;

/**
 * URL usada em execução: prefere DATABASE_URL_POOLED (pool de conexões) e usa
 * DATABASE_URL (direta) como alternativa. Valores vazios são ignorados.
 * As migrações continuam usando somente DATABASE_URL (prisma.config.ts).
 */
export function resolverUrlDeConexao(env: NodeJS.ProcessEnv = process.env): string {
  const pooled = env.DATABASE_URL_POOLED?.trim();
  if (pooled) {
    return pooled;
  }

  const direta = env.DATABASE_URL?.trim();
  if (direta) {
    return direta;
  }

  throw new Error("Nenhuma conexão de banco configurada: defina DATABASE_URL_POOLED ou DATABASE_URL");
}

/**
 * Cria o Prisma Client sob demanda, usando o adapter PostgreSQL (@prisma/adapter-pg).
 * A criação tardia permite que os testes substituam o módulo sem precisar de banco.
 */
export function getPrisma(): PrismaClient {
  if (client) {
    return client;
  }

  const connectionString = resolverUrlDeConexao();

  const adapter = new PrismaPg({ connectionString });
  client = globalThis.__rankingPokerPrisma__ ?? new PrismaClient({ adapter });

  if (process.env.NODE_ENV !== "production") {
    globalThis.__rankingPokerPrisma__ = client;
  }

  return client;
}

export async function disconnectPrisma(): Promise<void> {
  if (client) {
    await client.$disconnect();
    client = undefined;
    globalThis.__rankingPokerPrisma__ = undefined;
  }
}
