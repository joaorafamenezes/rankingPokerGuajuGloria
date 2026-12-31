import { Avatar } from "../ui/Avatar";
import { Card } from "../ui/Card";
import { TierBadge } from "../ui/TierBadge";
import { iniciaisDoNome, type LinhaClassificacao } from "../../lib/ranking";
import { Asterisco } from "./Asterisco";
import { Metricas } from "./Metricas";

interface RankingRowProps {
  linha: LinhaClassificacao;
}

function formatarPosicao(posicao: number): string {
  return `#${String(posicao).padStart(2, "0")}`;
}

/** Linha da classificação: posição, imagem e nome; abaixo, informações adicionais; depois PG, PD e AP. */
export function RankingRow({ linha }: RankingRowProps) {
  const { jogador, posicao } = linha;
  const temAdicionais = Boolean(jogador.apelido || jogador.selo || jogador.subtitulo);
  return (
    <Card
      as="li"
      variant="interactive"
      className="grid grid-cols-1 items-center gap-gutter-md md:grid-cols-[minmax(0,1fr)_auto] md:gap-gutter-lg"
    >
      <div className="flex min-w-0 flex-col gap-gutter-sm">
        <div className="flex min-w-0 items-center gap-gutter-md md:gap-gutter-lg">
          <span
            data-testid="posicao"
            className={`w-9 shrink-0 font-headline text-headline-md tabular-nums ${
              posicao === 1 ? "text-volt-lime" : "text-dark-on-surface"
            }`}
          >
            {formatarPosicao(posicao)}
          </span>
          <Avatar src={jogador.foto} alt={jogador.nome} initials={iniciaisDoNome(jogador.nome)} />
          <h3 className="min-w-0 break-words font-headline text-title-lg text-dark-on-surface uppercase">
            {jogador.nome}
            {linha.asterisco && <Asterisco />}
          </h3>
        </div>
        {temAdicionais && (
          <div
            data-testid="informacoes-adicionais"
            className="flex flex-wrap items-center gap-gutter-sm pl-[calc(2.25rem+3rem+0.75rem)] text-body-sm text-dark-on-surface-variant"
          >
            {jogador.apelido && <span>"{jogador.apelido}"</span>}
            {jogador.selo && <TierBadge tier={jogador.selo} />}
            {jogador.subtitulo && <span>{jogador.subtitulo}</span>}
          </div>
        )}
      </div>

      <Metricas pg={linha.pg} pd={linha.pd} ap={linha.ap} />
    </Card>
  );
}
