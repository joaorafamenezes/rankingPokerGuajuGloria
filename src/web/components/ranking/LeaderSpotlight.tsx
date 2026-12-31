import { Avatar } from "../ui/Avatar";
import { Card } from "../ui/Card";
import { TierBadge } from "../ui/TierBadge";
import {
  formatarAp,
  formatarNumero,
  iniciaisDoNome,
  type LinhaClassificacao,
  type Totais,
} from "../../lib/ranking";
import { Asterisco } from "./Asterisco";
import { Metricas } from "./Metricas";

interface LeaderSpotlightProps {
  lider: LinhaClassificacao;
  totais: Totais;
  periodo: string;
}

/** Destaque do líder do período, com PG, PD e AP, e os três cartões com os totais do período. */
export function LeaderSpotlight({ lider, totais, periodo }: LeaderSpotlightProps) {
  const { jogador } = lider;
  const indicadores = [
    { valor: formatarNumero(totais.pg), rotulo: "PG total" },
    { valor: formatarNumero(totais.pd), rotulo: "PD total" },
    { valor: formatarAp(totais.ap), rotulo: "AP total" },
  ];
  return (
    <section aria-label="Líder da Temporada" className="grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-12">
      <div className="flex flex-col items-start gap-gutter-lg sm:flex-row sm:items-center sm:gap-gutter-xl lg:col-span-7">
        <div className="relative shrink-0">
          <Avatar src={jogador.foto} alt={jogador.nome} initials={iniciaisDoNome(jogador.nome)} size="leader" />
          <span className="absolute -right-1 -bottom-1 rounded-sm bg-volt-lime px-gutter-sm py-gutter-xs font-headline text-label-sm text-on-volt-lime tabular-nums">
            #01
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-gutter-sm">
          <span className="font-mono text-label-sm text-dark-on-surface-variant uppercase">LÍDER • {periodo}</span>
          <div className="flex flex-wrap items-center gap-gutter-md">
            <h1 className="min-w-0 break-words font-headline text-display-lg-mobile text-balance text-dark-on-surface uppercase md:text-display-lg">
              {jogador.nome}
              {lider.asterisco && <Asterisco />}
            </h1>
            {jogador.selo && <TierBadge tier={jogador.selo} size="md" />}
          </div>
          <Metricas pg={lider.pg} pd={lider.pd} ap={lider.ap} prefixoTestId="lider-" destaque />
        </div>
      </div>

      <div data-testid="indicadores" className="grid grid-cols-3 gap-gutter-sm sm:gap-gutter-md lg:col-span-5">
        {indicadores.map((indicador) => (
          <Card
            key={indicador.rotulo}
            variant="elevated"
            className="flex h-full flex-col justify-between gap-gutter-md !p-gutter-md sm:!p-gutter-lg"
          >
            <span className="font-headline text-headline-md text-dark-on-surface tabular-nums sm:text-headline-lg">
              {indicador.valor}
            </span>
            <p className="font-body text-body-sm text-dark-on-surface-variant">{indicador.rotulo}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
