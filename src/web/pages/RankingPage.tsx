import { useState } from "react";
import { LeaderSpotlight } from "../components/ranking/LeaderSpotlight";
import { MENSAGEM_EM_BREVE, RankingHeader } from "../components/ranking/RankingHeader";
import { RankingRow } from "../components/ranking/RankingRow";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { InputField } from "../components/ui/InputField";
import { MarcadorVolt } from "../components/ui/Icon";
import { Tabs, type TabItem } from "../components/ui/Tabs";
import { idAba, idPainel } from "../components/ui/tabsIds";
import { normalizarBusca } from "../lib/busca";
import { obterDadosRanking, type JogadorRanking } from "../mocks/dadosSimulados";

type AbaId = "classificacao" | "etapas" | "estatisticas";
type Ordenacao = "points" | "stages" | "itm";

const ABAS: ReadonlyArray<TabItem<AbaId>> = [
  { id: "classificacao", label: "Classificação" },
  { id: "etapas", label: "Etapas" },
  { id: "estatisticas", label: "Estatísticas" },
];

const PREFIXO_ABAS = "ranking";

const CHAVE_ORDENACAO: Record<Ordenacao, (jogador: JogadorRanking) => number> = {
  points: (jogador) => jogador.pontos,
  stages: (jogador) => jogador.etapas,
  itm: (jogador) => jogador.itm,
};

function corresponde(jogador: JogadorRanking, busca: string): boolean {
  const termo = normalizarBusca(busca);
  if (!termo) return true;
  return normalizarBusca(`${jogador.nome} ${jogador.apelido} ${jogador.sobrenome}`).includes(termo);
}

const SELECT =
  "w-full cursor-pointer rounded border border-dark-outline-variant bg-dark-surface-container-high px-gutter-md py-gutter-sm text-body-md text-dark-on-surface focus:border-volt-lime focus:ring-1 focus:ring-volt-lime focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt-lime sm:w-auto";

/** Tela de ranking com dados simulados (D3-A), sem chamadas à API. */
export function RankingPage() {
  const dados = obterDadosRanking();
  const [aba, setAba] = useState<AbaId>("classificacao");
  const [busca, setBusca] = useState("");
  const [ordenacao, setOrdenacao] = useState<Ordenacao>("points");
  const [aviso, setAviso] = useState("");

  const lider = dados.jogadores.find((jogador) => jogador.id === dados.lider.jogadorId) ?? dados.jogadores[0];
  const jogadoresVisiveis = dados.jogadores
    .filter((jogador) => corresponde(jogador, busca))
    .sort((a, b) => CHAVE_ORDENACAO[ordenacao](b) - CHAVE_ORDENACAO[ordenacao](a));

  function avisarIndisponivel() {
    setAviso(MENSAGEM_EM_BREVE);
  }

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
              <li>{dados.temporada}</li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-dark-on-surface">
                Ranking Oficial
              </li>
            </ol>
          </nav>

          <LeaderSpotlight dados={dados} lider={lider} />

          <section aria-label="Tabela de Classificação" className="flex flex-col gap-gutter-xl">
            <Tabs
              label="Visões do ranking"
              tabs={ABAS}
              active={aba}
              onChange={setAba}
              aside={dados.resumoLista}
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
                        onChange={(evento) => setOrdenacao(evento.target.value as Ordenacao)}
                        className={SELECT}
                      >
                        <option value="points">Ordenar por: Pontuação</option>
                        <option value="stages">Ordenar por: Etapas</option>
                        <option value="itm">Ordenar por: Taxa ITM</option>
                      </select>
                    </label>
                  </div>

                  <Button onClick={avisarIndisponivel} className="w-full !py-gutter-sm sm:w-auto">
                    Lançar Resultado
                  </Button>
                </div>

                {jogadoresVisiveis.length === 0 ? (
                  <p role="status" className="rounded-md border border-dark-outline-variant bg-dark-surface-container-low p-gutter-xl text-center text-body-md text-dark-on-surface-variant">
                    Nenhum jogador encontrado
                  </p>
                ) : (
                  <ol aria-label="Classificação dos jogadores" className="flex flex-col gap-gutter-md">
                    {jogadoresVisiveis.map((jogador, indice) => (
                      <RankingRow
                        key={jogador.id}
                        jogador={jogador}
                        posicao={indice + 1}
                        metaPontos={dados.metaPontos}
                        onIndisponivel={avisarIndisponivel}
                      />
                    ))}
                  </ol>
                )}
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
                className="grid grid-cols-1 gap-gutter-lg focus-visible:outline-2 focus-visible:outline-volt-lime md:grid-cols-3"
              >
                {dados.estatisticas.map((estatistica) => (
                  <Card key={estatistica.id} variant="action" className="flex flex-col gap-gutter-sm">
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
