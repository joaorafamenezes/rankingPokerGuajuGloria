import { Avatar } from "../ui/Avatar";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { MarcadorVolt } from "../ui/Icon";
import { TierBadge } from "../ui/TierBadge";
import { nomeCompleto, nomeComApelido, type JogadorRanking } from "../../mocks/dadosSimulados";

interface RankingRowProps {
  jogador: JogadorRanking;
  posicao: number;
  metaPontos: number;
  onIndisponivel: () => void;
}

function Metrica({ valor, rotulo }: { valor: string; rotulo: string }) {
  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-gutter-xs">
        <MarcadorVolt />
        <span className="font-headline text-title-lg text-dark-on-surface tabular-nums">{valor}</span>
      </div>
      <span className="text-body-sm text-dark-on-surface-variant">{rotulo}</span>
    </div>
  );
}

/** Linha da classificação: posição, avatar, nome, selo, pontos, etapas, ITM, variação e edição. */
export function RankingRow({ jogador, posicao, metaPontos, onIndisponivel }: RankingRowProps) {
  const posicaoTexto = `#${String(posicao).padStart(2, "0")}`;
  return (
    <Card
      as="li"
      variant="interactive"
      className="grid grid-cols-1 items-center gap-gutter-md md:grid-cols-12 md:gap-gutter-lg"
    >
      <div className="flex min-w-0 items-center gap-gutter-md md:col-span-5 md:gap-gutter-lg">
        <span
          className={`w-9 shrink-0 font-headline text-headline-md tabular-nums ${posicao === 1 ? "text-volt-lime" : "text-dark-on-surface"}`}
        >
          {posicaoTexto}
        </span>
        <Avatar src={jogador.foto} alt={nomeCompleto(jogador)} initials={jogador.iniciais} />
        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h3 className="font-headline text-title-lg text-dark-on-surface uppercase">{nomeComApelido(jogador)}</h3>
            <TierBadge tier={jogador.selo} />
          </div>
          <span className="text-body-sm text-dark-on-surface-variant">{jogador.subtitulo}</span>
        </div>
      </div>

      <div className="flex items-center gap-gutter-sm md:col-span-3">
        <span className="rounded-sm bg-volt-lime px-gutter-xs py-0.5 font-mono text-label-sm text-on-volt-lime">PTS</span>
        <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">
          {jogador.pontos.toLocaleString("pt-BR")} / {metaPontos.toLocaleString("pt-BR")}
        </span>
      </div>

      <div className="flex items-center gap-gutter-lg md:col-span-2">
        <Metrica valor={String(jogador.etapas)} rotulo="Etapas" />
        <Metrica valor={`${jogador.itm}%`} rotulo="ITM" />
      </div>

      <div className="flex items-center justify-between gap-gutter-sm md:col-span-2 md:justify-end">
        <span
          className={`rounded-sm bg-dark-surface-container-high px-gutter-sm py-gutter-xs font-mono text-label-sm tabular-nums ${
            posicao === 1 ? "text-volt-lime" : "text-dark-on-surface-variant"
          }`}
        >
          {"+" + jogador.variacao + " pts"}
        </span>
        <Button variant="icon" icon="edit" aria-label={`Editar pontuação de ${nomeCompleto(jogador)}`} onClick={onIndisponivel} />
      </div>
    </Card>
  );
}
