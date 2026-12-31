import escudo from "../assets/escudo-poker-guajugloria.png";
import type { JogadorRanking } from "../lib/ranking";

export type { JogadorRanking } from "../lib/ranking";

/**
 * Dados simulados do frontend. O ranking usa os nomes e números reais do quadro físico
 * (Geral e 2026), sem a linha "Outros". É o único módulo que declara esses dados; para ligar
 * a API depois, basta trocar a implementação de `obterDadosLogin` e `obterDadosRanking`.
 */

export interface Indicador {
  valor: string;
  rotulo: string;
}

export interface DadosLogin {
  temporada: string;
  indicadores: Indicador[];
}

export interface EtapaResumo {
  id: string;
  status: "CONCLUÍDA" | "AGENDADA";
  titulo: string;
  detalhe: string;
  descricao: string;
  acao: "Ver Súmula" | "Abrir Inscrições";
}

export interface DadosRanking {
  acessoAtual: string;
  escudo: string;
  /** Anos disponíveis no seletor do período anual. */
  anosDisponiveis: number[];
  jogadores: JogadorRanking[];
  etapas: EtapaResumo[];
}

const DADOS_LOGIN: DadosLogin = {
  temporada: "TEMPORADA 2026",
  indicadores: [
    { valor: "24", rotulo: "Etapas concluídas" },
    { valor: "38", rotulo: "Jogadores ativos" },
  ],
};

function jogador(
  id: string,
  nome: string,
  geral: [number, number],
  ano2026?: [number, number],
): JogadorRanking {
  return {
    id,
    nome,
    geral: { pg: geral[0], pd: geral[1] },
    anos: ano2026 ? { 2026: { pg: ano2026[0], pd: ano2026[1] } } : {},
  };
}

const DADOS_RANKING: DadosRanking = {
  acessoAtual: "ORGANIZADOR",
  escudo,
  anosDisponiveis: [2026],
  jogadores: [
    jogador("caroline", "Caroline", [785, 1250], [30, 60]),
    jogador("thor", "Thor", [1215, 1950], [260, 410]),
    jogador("bruna", "Bruna", [600, 1020], [170, 270]),
    jogador("roberto", "Roberto", [1055, 1830], [240, 410]),
    jogador("cinthia", "Cinthia", [440, 760], [130, 250]),
    jogador("joao", "João", [725, 1450], [210, 350]),
    jogador("luan", "Luan", [210, 420]),
    jogador("julio", "Julio", [70, 140]),
    jogador("jadine", "Jadine", [180, 450], [60, 140]),
    jogador("yago", "Yago", [40, 100]),
    jogador("digo", "Digo", [110, 300]),
    jogador("lucas", "Lucas", [430, 1260], [130, 320]),
    jogador("emanuell", "Emanuell", [20, 60], [20, 60]),
    jogador("rafael", "Rafael", [510, 1660], [70, 350]),
  ],
  etapas: [
    {
      id: "etapa-24",
      status: "CONCLUÍDA",
      titulo: "Etapa #24 — Main Event",
      detalhe: "28/12/2026 • 42 jogadores",
      descricao: 'Campeão: Rafael "Guaju" Mendes (+140 pts).',
      acao: "Ver Súmula",
    },
    {
      id: "etapa-23",
      status: "CONCLUÍDA",
      titulo: "Etapa #23 — Deepstack 25K",
      detalhe: "21/12/2026 • 38 jogadores",
      descricao: 'Campeã: Camila "AllIn" Ferreira (+120 pts).',
      acao: "Ver Súmula",
    },
    {
      id: "etapa-25",
      status: "AGENDADA",
      titulo: "Etapa #25 — Encerramento 2026",
      detalhe: "04/01/2027 • 20h00",
      descricao: "Pontuação dobrada para os 9 finalistas da mesa final.",
      acao: "Abrir Inscrições",
    },
  ],
};

export function obterDadosLogin(): DadosLogin {
  return DADOS_LOGIN;
}

export function obterDadosRanking(): DadosRanking {
  return DADOS_RANKING;
}
