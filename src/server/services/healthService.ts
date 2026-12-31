import { getPrisma } from "../lib/prisma";
import { APP_VERSION } from "../lib/version";

export interface HealthStatus {
  status: "ok" | "degraded";
  version: string;
  database: "up" | "down";
  timestamp: string;
}

export async function checkDatabase(): Promise<boolean> {
  try {
    await getPrisma().$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}

export async function getHealthStatus(): Promise<HealthStatus> {
  const databaseUp = await checkDatabase();

  return {
    status: databaseUp ? "ok" : "degraded",
    version: APP_VERSION,
    database: databaseUp ? "up" : "down",
    timestamp: new Date().toISOString(),
  };
}
