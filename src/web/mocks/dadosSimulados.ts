import escudo from "../assets/escudo-poker-guajugloria.png";
import fotoRafael from "../assets/image_1.png";
import fotoCamila from "../assets/image_2.png";
import fotoBruno from "../assets/image_3.png";
import fotoLucas from "../assets/image_4.png";
import type { Tier } from "../components/ui/TierBadge";

/**
 * Dados simulados do frontend (D3-A): reproduzem os valores ilustrativos do design do Stitch.
 * É o único módulo que declara esses dados; para ligar a API depois, basta trocar a implementação
 * de `obterDadosLogin` e `obterDadosRanking`, mantendo os tipos.
 */

export interface Indicador {
  valor: string;
  rotulo: string;
}

export interface DadosLogin {
  temporada: string;
  indicadores: Indicador[];
}

export interface JogadorRanking {
  id: string;
  nome: string;
  apelido: string;
  sobrenome: string;
  selo: Tier;
  subtitulo: string;
  pontos: number;
  etapas: number;
  itm: number;
  variacao: number;
  foto?: string;
  iniciais: string;
}

export interface EtapaResumo {
  id: string;
  status: "CONCLUÍDA" | "AGENDADA";
  titulo: string;
  detalhe: string;
  descricao: string;
  acao: "Ver Súmula" | "Abrir Inscrições";
}

export interface Estatistica {
  id: string;
  rotulo: string;
  valor: string;
  descricao: string;
  destaque?: boolean;
}

export interface DadosRanking {
  temporada: string;
  acessoAtual: string;
  escudo: string;
  lider: {
    jogadorId: string;
    local: string;
    equipe: string;
    altFoto: string;
  };
  metaPontos: number;
  indicadores: Array<Indicador & { icone: "playing_cards" | "emoji_events" | "trending_up" }>;
  resumoLista: string;
  jogadores: JogadorRanking[];
  etapas: EtapaResumo[];
  estatisticas: Estatistica[];
}

const DADOS_LOGIN: DadosLogin = {
  temporada: "TEMPORADA 2026",
  indicadores: [
    { valor: "24", rotulo: "Etapas concluídas" },
    { valor: "38", rotulo: "Jogadores ativos" },
  ],
};

const DADOS_RANKING: DadosRanking = {
  temporada: "Temporada 2026",
  acessoAtual: "ORGANIZADOR",
  escudo,
  lider: {
    jogadorId: "rafael-mendes",
    local: "Sede GuajuGlória, RS",
    equipe: "Equipe Principal",
    altFoto: "Rafael Guaju Mendes, líder atual do ranking",
  },
  metaPontos: 2000,
  indicadores: [
    { valor: "24", rotulo: "Etapas", icone: "playing_cards" },
    { valor: "11", rotulo: "Mesas Finais", icone: "emoji_events" },
    { valor: "62%", rotulo: "Taxa ITM", icone: "trending_up" },
  ],
  resumoLista: "Temporada 2026 • 6 jogadores em destaque de 38 inscritos",
  jogadores: [
    {
      id: "rafael-mendes",
      nome: "Rafael",
      apelido: "Guaju",
      sobrenome: "Mendes",
      selo: "OURO",
      subtitulo: "6 títulos na temporada • Capitão",
      pontos: 1840,
      etapas: 24,
      itm: 62,
      variacao: 140,
      foto: fotoRafael,
      iniciais: "RM",
    },
    {
      id: "camila-ferreira",
      nome: "Camila",
      apelido: "AllIn",
      sobrenome: "Ferreira",
      selo: "OURO",
      subtitulo: "4 títulos na temporada • Deepstack",
      pontos: 1695,
      etapas: 22,
      itm: 59,
      variacao: 95,
      foto: fotoCamila,
      iniciais: "CF",
    },
    {
      id: "bruno-costa",
      nome: "Bruno",
      apelido: "River",
      sobrenome: "Costa",
      selo: "PRATA",
      subtitulo: "3 títulos na temporada • Regular",
      pontos: 1540,
      etapas: 23,
      itm: 52,
      variacao: 80,
      foto: fotoBruno,
      iniciais: "BC",
    },
    {
      id: "lucas-oliveira",
      nome: "Lucas",
      apelido: "Nuts",
      sobrenome: "Oliveira",
      selo: "PRATA",
      subtitulo: "2 títulos na temporada • Turbo KO",
      pontos: 1410,
      etapas: 20,
      itm: 48,
      variacao: 65,
      foto: fotoLucas,
      iniciais: "LO",
    },
    {
      id: "thiago-almeida",
      nome: "Thiago",
      apelido: "Glória",
      sobrenome: "Almeida",
      selo: "BRONZE",
      subtitulo: "1 título na temporada • Omaha",
      pontos: 1285,
      etapas: 19,
      itm: 45,
      variacao: 50,
      iniciais: "TG",
    },
    {
      id: "marina-santos",
      nome: "Marina",
      apelido: "Bluff",
      sobrenome: "Santos",
      selo: "BRONZE",
      subtitulo: "1 título na temporada • Bounty",
      pontos: 1190,
      etapas: 18,
      itm: 44,
      variacao: 40,
      iniciais: "MS",
    },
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
  estatisticas: [
    {
      id: "media-inscritos",
      rotulo: "MÉDIA DE INSCRITOS",
      valor: "39,4 jogadores",
      descricao: "Por etapa regular na sede oficial",
    },
    {
      id: "sequencia-itm",
      rotulo: "MAIOR SEQUÊNCIA ITM",
      valor: "7 etapas seguidas",
      descricao: 'Rafael "Guaju" Mendes (Etapas #14–#20)',
      destaque: true,
    },
    {
      id: "total-pontos",
      rotulo: "TOTAL DE PONTOS DISTRIBUÍDOS",
      valor: "28.450 pts",
      descricao: "Acumulado oficial da Temporada 2026",
    },
  ],
};

export function obterDadosLogin(): DadosLogin {
  return DADOS_LOGIN;
}

export function obterDadosRanking(): DadosRanking {
  return DADOS_RANKING;
}

export function nomeComApelido(jogador: Pick<JogadorRanking, "nome" | "apelido" | "sobrenome">): string {
  return `${jogador.nome} "${jogador.apelido}" ${jogador.sobrenome}`.toUpperCase();
}

export function nomeCompleto(jogador: Pick<JogadorRanking, "nome" | "sobrenome">): string {
  return `${jogador.nome} ${jogador.sobrenome}`;
}
