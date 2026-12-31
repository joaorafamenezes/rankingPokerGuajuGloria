import { useState } from "react";
import { LeaderSpotlight } from "../components/ranking/LeaderSpotlight";
import { MENSAGEM_EM_BREVE, RankingHeader } from "../components/ranking/RankingHeader";
import { Metricas } from "../components/ranking/Metricas";
import { RankingRow } from "../components/ranking/RankingRow";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { InputField } from "../components/ui/InputField";
import { MarcadorVolt } from "../components/ui/Icon";
import { Tabs, type TabItem } from "../components/ui/Tabs";
import { idAba, idPainel } from "../components/ui/tabsIds";
import { normalizarBusca } from "../lib/busca";
import {
  calcularTotais,
  formatarAp,
  formatarNumero,
  montarClassificacao,
  ordenarParaExibicao,
  rotuloPeriodo,
  type CriterioOrdenacao,
  type LinhaClassificacao,
  type Periodo,
  type Totais,
} from "../lib/ranking";
import { obterDadosRanking } from "../mocks/dadosSimulados";

type AbaId = "classificacao" | "etapas" | "estatisticas";
type TipoPeriodo = "geral" | "anual";

const ABAS: ReadonlyArray<TabItem<AbaId>> = [
  { id: "classificacao", label: "Classificação" },
  { id: "etapas", label: "Etapas" },
  { id: "estatisticas", label: "Estatísticas" },
];

const PREFIXO_ABAS = "ranking";

const SELECT =
  "w-full cursor-pointer rounded border border-dark-outline-variant bg-dark-surface-container-high px-gutter-md py-gutter-sm text-body-md text-dark-on-surface focus:border-volt-lime focus:ring-1 focus:ring-volt-lime focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt-lime sm:w-auto";

const FOCO = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt-lime";

function corresponde(linha: LinhaClassificacao, busca: string): boolean {
  const termo = normalizarBusca(busca);
  if (!termo) return true;
  const { nome, apelido } = linha.jogador;
  return normalizarBusca(`${nome} ${apelido ?? ""}`).includes(termo);
}

function BotaoPeriodo({
  rotulo,
  selecionado,
  onClick,
}: {
  rotulo: string;
  selecionado: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selecionado}
      onClick={onClick}
      className={`cursor-pointer rounded border px-gutter-lg py-gutter-sm font-headline text-label-lg uppercase transition-colors duration-state-change ${FOCO} ${
        selecionado
          ? "border-volt-lime bg-volt-lime text-on-volt-lime"
          : "border-dark-outline-variant bg-dark-surface-container-high text-dark-on-surface-variant hover:text-dark-on-surface"
      }`}
    >
      {rotulo}
      {selecionado && <span className="sr-only"> (selecionado)</span>}
    </button>
  );
}

function LinhaTotais({ totais, periodo }: { totais: Totais; periodo: string }) {
  return (
    <div
      data-testid="totais"
      className="grid grid-cols-1 items-center gap-gutter-md rounded-md border border-volt-lime bg-dark-surface-container-low px-gutter-lg py-gutter-lg md:grid-cols-[minmax(0,1fr)_auto] md:px-gutter-xl"
    >
      <p data-testid="totais-rotulo" className="font-headline text-title-lg text-dark-on-surface uppercase">
        Totais — {periodo}
      </p>
      <Metricas pg={totais.pg} pd={totais.pd} ap={totais.ap} />
    </div>
  );
}

function Legenda() {
  return (
    <section aria-label="Legenda" className="rounded-md border border-dark-outline-variant bg-dark-surface-container-low p-gutter-lg">
      <ul className="flex flex-col gap-gutter-xs text-body-sm text-dark-on-surface-variant">
        <li>PG = pontos ganhos (10 por adversário derrotado)</li>
        <li>PD = pontos disputados (10 por adversário)</li>
        <li>AP = aproveitamento (PG/PD × 100)</li>
        <li>* = PD insuficientes (mínimo de 100 por ano)</li>
      </ul>
    </section>
  );
}

/** Tela de ranking com PG, PD e AP, períodos Geral e anual, e dados simulados do quadro. */
export function RankingPage() {
  const dados = obterDadosRanking();
  const [aba, setAba] = useState<AbaId>("classificacao");
  const [tipoPeriodo, setTipoPeriodo] = useState<TipoPeriodo>("geral");
  const [ano, setAno] = useState<number>(dados.anosDisponiveis[0]);
  const [busca, setBusca] = useState("");
  const [ordenacao, setOrdenacao] = useState<CriterioOrdenacao>("ap");
  const [aviso, setAviso] = useState("");

  const periodo: Periodo = tipoPeriodo === "geral" ? { tipo: "geral" } : { tipo: "anual", ano };
  const rotulo = rotuloPeriodo(periodo);
  const classificacao = montarClassificacao(dados.jogadores, periodo);
  const totais = calcularTotais(classificacao);
  const lider = classificacao[0];
  const visiveis = ordenarParaExibicao(
    classificacao.filter((linha) => corresponde(linha, busca)),
    ordenacao,
  );

  function avisarIndisponivel() {
    setAviso(MENSAGEM_EM_BREVE);
  }

  const estatisticas = [
    { rotulo: "PG TOTAL", valor: formatarNumero(totais.pg), descricao: `Soma dos pontos ganhos — ${rotulo}` },
    { rotulo: "PD TOTAL", valor: formatarNumero(totais.pd), descricao: `Soma dos pontos disputados — ${rotulo}` },
    { rotulo: "AP TOTAL", valor: formatarAp(totais.ap), descricao: "PG total ÷ PD total × 100", destaque: true },
    { rotulo: "JOGADORES", valor: String(classificacao.length), descricao: `Jogadores no ranking — ${rotulo}` },
  ];

  return (
    <div
      data-testid="tema-escuro"
      className="flex min-h-screen flex-col overflow-x-hidden bg-dark-surface font-body text-dark-on-surface"
    >
      <RankingHeader escudo={dados.escudo} acessoAtual={dados.acessoAtual} onIndisponivel={avisarIndisponivel} />

      <main className="diagonal-stripes flex-1">
        <div className="mx-auto flex max-w-7xl flex-col gap-section px-gutter-lg py-section lg:px-page-margin">
          <nav aria-label="Trilha de navegação" className="flex items-center gap-gutter-sm text-body-sm text-dark-on-surface-variant">
            <MarcadorVolt />
            <ol className="flex flex-wrap items-center gap-gutter-sm">
              <li>Início</li>
              <li aria-hidden="true">/</li>
              <li>Ranking Pôquer</li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-dark-on-surface">
                {rotulo}
              </li>
            </ol>
          </nav>

          {lider && <LeaderSpotlight lider={lider} totais={totais} periodo={rotulo} />}

          <section aria-label="Tabela de Classificação" className="flex flex-col gap-gutter-xl">
            <Tabs
              label="Visões do ranking"
              tabs={ABAS}
              active={aba}
              onChange={setAba}
              aside={`${rotulo} • ${classificacao.length} jogadores`}
              idPrefix={PREFIXO_ABAS}
            />

            {aba === "classificacao" && (
              <div
                role="tabpanel"
                id={idPainel(PREFIXO_ABAS, "classificacao")}
                aria-labelledby={idAba(PREFIXO_ABAS, "classificacao")}
                tabIndex={0}
                className="flex flex-col gap-gutter-lg focus-visible:outline-2 focus-visible:outline-volt-lime"
              >
                <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                  <div className="flex w-full flex-wrap items-center gap-gutter-md sm:w-auto sm:flex-1">
                    <div role="group" aria-label="Período do ranking" className="flex items-center gap-gutter-sm">
                      <BotaoPeriodo rotulo="Geral" selecionado={tipoPeriodo === "geral"} onClick={() => setTipoPeriodo("geral")} />
                      <BotaoPeriodo rotulo="Anual" selecionado={tipoPeriodo === "anual"} onClick={() => setTipoPeriodo("anual")} />
                    </div>
                    {tipoPeriodo === "anual" && (
                      <label className="flex items-center gap-gutter-sm">
                        <span className="font-body text-label-md text-dark-on-surface">Ano</span>
                        <select value={ano} onChange={(evento) => setAno(Number(evento.target.value))} className={SELECT}>
                          {dados.anosDisponiveis.map((opcao) => (
                            <option key={opcao} value={opcao}>
                              {opcao}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    <InputField
                      label="Buscar jogador no ranking"
                      hideLabel
                      icon="search"
                      type="search"
                      placeholder="Buscar jogador..."
                      value={busca}
                      onChange={(evento) => setBusca(evento.target.value)}
                      containerClassName="sm:!w-72"
                    />
                    <label className="flex w-full items-center gap-gutter-sm sm:w-auto">
                      <span className="sr-only">Ordenar classificação</span>
                      <select
                        value={ordenacao}
                        onChange={(evento) => setOrdenacao(evento.target.value as CriterioOrdenacao)}
                        className={SELECT}
                      >
                        <option value="ap">Ordenar por: Aproveitamento</option>
                        <option value="pg">Ordenar por: Pontos Ganhos</option>
                        <option value="pd">Ordenar por: Pontos Disputados</option>
                      </select>
                    </label>
                  </div>

                  <Button onClick={avisarIndisponivel} className="w-full !py-gutter-sm sm:w-auto">
                    Lançar Resultado
                  </Button>
                </div>

                {classificacao.length === 0 ? (
                  <p role="status" className="rounded-md border border-dark-outline-variant bg-dark-surface-container-low p-gutter-xl text-center text-body-md text-dark-on-surface-variant">
                    Nenhum jogador cadastrado neste período
                  </p>
                ) : visiveis.length === 0 ? (
                  <p role="status" className="rounded-md border border-dark-outline-variant bg-dark-surface-container-low p-gutter-xl text-center text-body-md text-dark-on-surface-variant">
                    Nenhum jogador encontrado
                  </p>
                ) : (
                  <ol aria-label="Classificação dos jogadores" className="flex flex-col gap-gutter-md">
                    {visiveis.map((linha) => (
                      <RankingRow key={linha.jogador.id} linha={linha} />
                    ))}
                  </ol>
                )}

                <LinhaTotais totais={totais} periodo={rotulo} />
                <Legenda />
              </div>
            )}

            {aba === "etapas" && (
              <div
                role="tabpanel"
                id={idPainel(PREFIXO_ABAS, "etapas")}
                aria-labelledby={idAba(PREFIXO_ABAS, "etapas")}
                tabIndex={0}
                className="grid grid-cols-1 gap-gutter-lg focus-visible:outline-2 focus-visible:outline-volt-lime md:grid-cols-3"
              >
                {dados.etapas.map((etapa) => (
                  <Card key={etapa.id} variant="action" className="flex flex-col justify-between gap-gutter-lg">
                    <header className="flex flex-col gap-gutter-xs">
                      <span
                        className={`font-mono text-label-sm uppercase ${etapa.status === "AGENDADA" ? "text-cyan-accent" : "text-volt-lime"}`}
                      >
                        {etapa.status}
                      </span>
                      <h3 className="font-headline text-title-lg text-dark-on-surface">{etapa.titulo}</h3>
                      <p className="font-body text-body-sm text-dark-on-surface-variant">{etapa.detalhe}</p>
                    </header>
                    <p className="font-body text-body-md text-dark-on-surface-variant">{etapa.descricao}</p>
                    <footer>
                      <Button variant={etapa.acao === "Abrir Inscrições" ? "primary" : "secondary"} onClick={avisarIndisponivel} className="!py-gutter-sm">
                        {etapa.acao}
                      </Button>
                    </footer>
                  </Card>
                ))}
              </div>
            )}

            {aba === "estatisticas" && (
              <div
                role="tabpanel"
                id={idPainel(PREFIXO_ABAS, "estatisticas")}
                aria-labelledby={idAba(PREFIXO_ABAS, "estatisticas")}
                tabIndex={0}
                className="grid grid-cols-1 gap-gutter-lg focus-visible:outline-2 focus-visible:outline-volt-lime sm:grid-cols-2 lg:grid-cols-4"
              >
                {estatisticas.map((estatistica) => (
                  <Card key={estatistica.rotulo} variant="action" className="flex flex-col gap-gutter-sm">
                    <span className="font-mono text-label-sm text-dark-on-surface-variant uppercase">{estatistica.rotulo}</span>
                    <span
                      className={`font-headline text-headline-lg tabular-nums ${estatistica.destaque ? "text-volt-lime" : "text-dark-on-surface"}`}
                    >
                      {estatistica.valor}
                    </span>
                    <p className="text-body-sm text-dark-on-surface-variant">{estatistica.descricao}</p>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <div
        role="status"
        aria-live="polite"
        className={
          aviso
            ? "fixed bottom-gutter-lg left-1/2 z-40 -translate-x-1/2 rounded-md border border-volt-lime bg-dark-surface-container-high px-gutter-lg py-gutter-sm font-body text-body-md text-dark-on-surface"
            : "sr-only"
        }
      >
        {aviso}
      </div>
    </div>
  );
}
