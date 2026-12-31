import { useEffect, useState } from "react";
import { fetchHealth, HealthStatus } from "../services/healthApi";

type State =
  | { kind: "loading" }
  | { kind: "loaded"; health: HealthStatus }
  | { kind: "error"; message: string };

export function HealthStatusCard() {
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    const controller = new AbortController();

    fetchHealth(controller.signal)
      .then((health) => setState({ kind: "loaded", health }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        setState({ kind: "error", message: error instanceof Error ? error.message : "Erro desconhecido" });
      });

    return () => controller.abort();
  }, []);

  return (
    <section
      aria-labelledby="status-api"
      className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg"
    >
      <h2 id="status-api" className="text-sm font-semibold uppercase tracking-wide text-slate-400">
        Status da API
      </h2>

      {state.kind === "loading" && <p className="mt-3 text-slate-300">Consultando /api/health…</p>}

      {state.kind === "error" && (
        <p role="alert" className="mt-3 text-rose-400">
          Não foi possível consultar a API: {state.message}
        </p>
      )}

      {state.kind === "loaded" && (
        <dl className="mt-3 grid grid-cols-2 gap-y-2 text-sm">
          <dt className="text-slate-400">Aplicação</dt>
          <dd className={state.health.status === "ok" ? "font-semibold text-emerald-400" : "font-semibold text-amber-400"}>
            {state.health.status === "ok" ? "Funcionando" : "Degradada"}
          </dd>
          <dt className="text-slate-400">Banco de dados</dt>
          <dd className="text-slate-100">{state.health.database === "up" ? "Conectado" : "Indisponível"}</dd>
          <dt className="text-slate-400">Versão</dt>
          <dd className="text-slate-100">{state.health.version}</dd>
        </dl>
      )}
    </section>
  );
}
