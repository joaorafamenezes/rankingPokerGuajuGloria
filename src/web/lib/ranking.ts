import type { Tier } from "../components/ui/TierBadge";

/** Registro de pontos de um jogador em um período. */
export interface RegistroPontos {
  pg: number;
  pd: number;
}

export interface JogadorRanking {
  id: string;
  nome: string;
  apelido?: string;
  selo?: Tier;
  subtitulo?: string;
  foto?: string;
  /** Acumulado de todos os anos. */
  geral: RegistroPontos;
  /** Registros por ano. */
  anos: Record<number, RegistroPontos>;
}

export type Periodo = { tipo: "geral" } | { tipo: "anual"; ano: number };

export type CriterioOrdenacao = "ap" | "pg" | "pd";

export interface LinhaClassificacao {
  jogador: JogadorRanking;
  pg: number;
  pd: number;
  /** Percentual inteiro, ou null quando PD = 0. */
  ap: number | null;
  asterisco: boolean;
  /** Posição oficial por AP no período. */
  posicao: number;
}

export interface Totais {
  pg: number;
  pd: number;
  ap: number | null;
}

const PD_MINIMO_SEM_ASTERISCO = 100;

/** AP = PG ÷ PD × 100, arredondado para o inteiro mais próximo (0,5 para cima). Null quando PD = 0. */
export function calcularAp(pg: number, pd: number): number | null {
  if (pd === 0) return null;
  return Math.round((pg / pd) * 100);
}

export function formatarAp(ap: number | null): string {
  return ap === null ? "—" : `${ap}%`;
}

export function formatarNumero(valor: number): string {
  return valor.toLocaleString("pt-BR");
}

export function iniciaisDoNome(nome: string): string {
  return nome.trim().slice(0, 2).toUpperCase();
}

function pdInsuficiente(pd: number): boolean {
  return pd >= 1 && pd < PD_MINIMO_SEM_ASTERISCO;
}

function registroDoPeriodo(jogador: JogadorRanking, periodo: Periodo): RegistroPontos | undefined {
  return periodo.tipo === "geral" ? jogador.geral : jogador.anos[periodo.ano];
}

function temAsterisco(jogador: JogadorRanking, periodo: Periodo, registro: RegistroPontos): boolean {
  if (periodo.tipo === "anual") return pdInsuficiente(registro.pd);
  return Object.values(jogador.anos).some((ano) => pdInsuficiente(ano.pd));
}

function compararNome(a: string, b: string): number {
  return a.localeCompare(b, "pt-BR", { sensitivity: "base" });
}

type Base = Omit<LinhaClassificacao, "posicao">;

/** Ordem oficial: AP inteiro decrescente, maior PG, maior PD e nome. PD = 0 fica por último, em ordem alfabética. */
function compararOficial(a: Base, b: Base): number {
  if (a.ap === null || b.ap === null) {
    if (a.ap === null && b.ap === null) return compararNome(a.jogador.nome, b.jogador.nome);
    return a.ap === null ? 1 : -1;
  }
  if (a.ap !== b.ap) return b.ap - a.ap;
  if (a.pg !== b.pg) return b.pg - a.pg;
  if (a.pd !== b.pd) return b.pd - a.pd;
  return compararNome(a.jogador.nome, b.jogador.nome);
}

/** Monta a classificação do período na ordem oficial, com a posição oficial de cada jogador. */
export function montarClassificacao(jogadores: JogadorRanking[], periodo: Periodo): LinhaClassificacao[] {
  const base: Base[] = [];
  for (const jogador of jogadores) {
    const registro = registroDoPeriodo(jogador, periodo);
    if (!registro) continue;
    base.push({
      jogador,
      pg: registro.pg,
      pd: registro.pd,
      ap: calcularAp(registro.pg, registro.pd),
      asterisco: temAsterisco(jogador, periodo, registro),
    });
  }
  return base.sort(compararOficial).map((linha, indice) => ({ ...linha, posicao: indice + 1 }));
}

/** Reordena para exibição. Nas ordenações alternativas, a posição oficial é mantida e os empates seguem a ordem oficial. */
export function ordenarParaExibicao(linhas: LinhaClassificacao[], criterio: CriterioOrdenacao): LinhaClassificacao[] {
  if (criterio === "ap") return [...linhas];
  return [...linhas].sort((a, b) => b[criterio] - a[criterio] || a.posicao - b.posicao);
}

export function calcularTotais(registros: RegistroPontos[]): Totais {
  const pg = registros.reduce((soma, r) => soma + r.pg, 0);
  const pd = registros.reduce((soma, r) => soma + r.pd, 0);
  return { pg, pd, ap: calcularAp(pg, pd) };
}

export function rotuloPeriodo(periodo: Periodo): string {
  return periodo.tipo === "geral" ? "Geral" : String(periodo.ano);
}
