import { formatarAp, formatarNumero } from "../../lib/ranking";

interface MetricasProps {
  pg: number;
  pd: number;
  ap: number | null;
  prefixoTestId?: string;
  destaque?: boolean;
}

const ITENS = [
  { chave: "pg", sigla: "PG", nome: "Pontos Ganhos" },
  { chave: "pd", sigla: "PD", nome: "Pontos Disputados" },
  { chave: "ap", sigla: "AP", nome: "Aproveitamento" },
] as const;

/** PG, PD e AP lado a lado, em três colunas de mesma largura, com rótulos visíveis. */
export function Metricas({ pg, pd, ap, prefixoTestId = "", destaque = false }: MetricasProps) {
  const valores = { pg: formatarNumero(pg), pd: formatarNumero(pd), ap: formatarAp(ap) };
  return (
    <dl data-testid={prefixoTestId ? undefined : "metricas"} className="grid w-full grid-cols-3 gap-gutter-sm md:w-auto">
      {ITENS.map((item) => (
        <div
          key={item.chave}
          className="flex min-w-0 flex-col items-center gap-gutter-xs rounded-md border border-dark-outline-variant bg-dark-surface-container px-gutter-sm py-gutter-sm md:w-24"
        >
          <dt className="font-mono text-label-sm text-dark-on-surface-variant">
            <span aria-hidden="true">{item.sigla}</span>
            <span className="sr-only">{item.nome}</span>
          </dt>
          <dd
            data-testid={prefixoTestId + item.chave}
            className={`font-headline tabular-nums ${destaque ? "text-headline-md" : "text-title-lg"} ${
              item.chave === "ap" ? "text-volt-lime" : "text-dark-on-surface"
            }`}
          >
            {valores[item.chave]}
          </dd>
        </div>
      ))}
    </dl>
  );
}
