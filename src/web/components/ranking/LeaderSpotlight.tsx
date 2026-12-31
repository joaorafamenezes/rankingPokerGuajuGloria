import { Avatar } from "../ui/Avatar";
import { Card } from "../ui/Card";
import { Icon } from "../ui/Icon";
import { MarcadorVolt } from "../ui/Icon";
import { ProgressBar } from "../ui/ProgressBar";
import { TierBadge } from "../ui/TierBadge";
import { nomeComApelido, type DadosRanking, type JogadorRanking } from "../../mocks/dadosSimulados";

interface LeaderSpotlightProps {
  dados: DadosRanking;
  lider: JogadorRanking;
}

function formatarPontos(valor: number): string {
  return valor.toLocaleString("pt-BR");
}

/** Destaque do líder da temporada com a barra de progresso e os três indicadores. */
export function LeaderSpotlight({ dados, lider }: LeaderSpotlightProps) {
  const faltam = Math.max(dados.metaPontos - lider.pontos, 0);
  return (
    <section aria-label="Líder da Temporada" className="grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-12">
      <div className="flex flex-col items-start gap-gutter-lg sm:flex-row sm:items-center sm:gap-gutter-xl lg:col-span-7">
        <div className="relative shrink-0">
          <Avatar src={lider.foto} alt={dados.lider.altFoto} initials={lider.iniciais} size="leader" />
          <span className="absolute -right-1 -bottom-1 rounded-sm bg-volt-lime px-gutter-sm py-gutter-xs font-headline text-label-sm text-on-volt-lime tabular-nums">
            #01
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-md text-body-sm text-dark-on-surface-variant">
            <span className="inline-flex items-center gap-gutter-xs">
              <Icon name="location_on" className="size-[14px]" />
              <span>{dados.lider.local}</span>
            </span>
            <span className="inline-flex items-center gap-gutter-xs">
              <Icon name="shield" className="size-[14px]" />
              <span>{dados.lider.equipe}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-md">
            <h1 className="font-headline text-display-lg-mobile text-balance text-dark-on-surface uppercase md:text-display-lg">
              {nomeComApelido(lider)}
            </h1>
            <TierBadge tier={lider.selo} size="md" />
          </div>

          <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
            <span className="font-mono text-label-sm text-dark-on-surface-variant uppercase">PONTUAÇÃO DA TEMPORADA</span>
            <ProgressBar value={lider.pontos} max={dados.metaPontos} label="Progresso de pontos na temporada" />
            <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs">
              <div className="flex items-center gap-gutter-xs">
                <span className="inline-flex items-center justify-center rounded-sm bg-volt-lime px-gutter-xs py-0.5 font-mono text-label-sm text-on-volt-lime">
                  PTS
                </span>
                <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">
                  {formatarPontos(lider.pontos)} / {formatarPontos(dados.metaPontos)}
                </span>
              </div>
              <span className="font-mono text-label-sm text-dark-on-surface-variant uppercase tabular-nums">
                {faltam} PTS PARA O TÍTULO ANUAL
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-gutter-sm sm:gap-gutter-md lg:col-span-5">
        {dados.indicadores.map((indicador) => (
          <Card key={indicador.rotulo} variant="elevated" className="flex h-full flex-col justify-between gap-gutter-md !p-gutter-md sm:!p-gutter-lg">
            <header className="flex items-center justify-between gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-dark-on-surface tabular-nums sm:text-headline-lg">{indicador.valor}</h2>
              <Icon name={indicador.icone} className="hidden size-[18px] text-dark-on-surface-variant sm:block" />
            </header>
            <div className="flex items-center gap-gutter-sm">
              <MarcadorVolt />
              <p className="font-body text-body-sm text-dark-on-surface-variant">{indicador.rotulo}</p>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
