export interface HealthStatus {
  status: "ok" | "degraded";
  version: string;
  database: "up" | "down";
  timestamp: string;
}

export async function fetchHealth(signal?: AbortSignal): Promise<HealthStatus> {
  const response = await fetch("/api/health", { signal, headers: { Accept: "application/json" } });

  // 503 também traz o corpo com o status "degraded".
  if (!response.ok && response.status !== 503) {
    throw new Error(`Falha ao consultar /api/health (HTTP ${response.status})`);
  }

  return (await response.json()) as HealthStatus;
}
