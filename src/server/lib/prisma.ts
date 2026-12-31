import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

declare global {
  var __rankingPokerPrisma__: PrismaClient | undefined;
}

let client: PrismaClient | undefined;

/**
 * Cria o Prisma Client sob demanda, usando o adapter PostgreSQL (@prisma/adapter-pg).
 * A criação tardia permite que os testes substituam o módulo sem precisar de banco.
 */
export function getPrisma(): PrismaClient {
  if (client) {
    return client;
  }

  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL não configurada");
  }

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
