import { describe, expect, it } from "vitest";
import {
  calcularAp,
  formatarAp,
  formatarNumero,
  montarClassificacao,
  calcularTotais,
  type JogadorRanking,
} from "./ranking";

function jogador(id: string, nome: string, geral: [number, number], anos: Record<number, [number, number]> = {}): JogadorRanking {
  return {
    id,
    nome,
    geral: { pg: geral[0], pd: geral[1] },
    anos: Object.fromEntries(Object.entries(anos).map(([ano, [pg, pd]]) => [ano, { pg, pd }])),
  };
}

describe("BDD-09: arredondamento do AP (CA-06)", () => {
  it.each([
    [0, 100, "0%"],
    [785, 1250, "63%"],
    [320, 770, "42%"],
    [430, 1260, "34%"],
    [50, 200, "25%"],
    [1, 8, "13%"],
    [100, 100, "100%"],
    [625, 1250, "50%"],
  ])("PG %i e PD %i resultam em %s", (pg, pd, esperado) => {
    expect(formatarAp(calcularAp(pg, pd))).toBe(esperado);
  });

  it("formata números em pt-BR", () => {
    expect(formatarNumero(1250)).toBe("1.250");
  });
});

describe("BDD-10: jogador sem pontos disputados (CA-07)", () => {
  it("retorna AP indefinido quando PD = 0", () => {
    expect(calcularAp(0, 0)).toBeNull();
    expect(formatarAp(null)).toBe("—");
  });
});

describe("BDD-16: desempate por PD e por nome (CA-10)", () => {
  it("ordena por AP inteiro, maior PG, maior PD e nome", () => {
    const jogadores = [
      jogador("ana", "Ana", [40, 99]),
      jogador("bia", "Bia", [40, 100]),
      jogador("bruno", "Bruno", [20, 50]),
      jogador("andre", "André", [20, 50]),
    ];
    const linhas = montarClassificacao(jogadores, { tipo: "geral" });
    expect(linhas.map((l) => l.jogador.nome)).toEqual(["Bia", "Ana", "André", "Bruno"]);
    expect(linhas.map((l) => l.posicao)).toEqual([1, 2, 3, 4]);
  });
});

describe("BDD-31 e BDD-32: asterisco com vários anos (CA-08, CA-09)", () => {
  const base = [
    jogador("julio", "Julio", [110, 230], { 2025: [40, 90], 2026: [70, 140] }),
    jogador("ana", "Ana", [100, 100], { 2025: [100, 100], 2026: [0, 0] }),
    jogador("bento", "Bento", [0, 0], { 2026: [0, 0] }),
    jogador("carla", "Carla", [100, 201], { 2025: [1, 1], 2026: [99, 200] }),
  ];

  it("no Geral marca quem teve algum ano com PD entre 1 e 99", () => {
    const geral = montarClassificacao(base, { tipo: "geral" });
    const marcados = geral.filter((l) => l.asterisco).map((l) => l.jogador.nome).sort();
    expect(marcados).toEqual(["Carla", "Julio"]);

    const semJulio2025 = base.map((j) => (j.id === "julio" ? { ...j, anos: { 2026: j.anos[2026] } } : j));
    const depois = montarClassificacao(semJulio2025, { tipo: "geral" });
    expect(depois.filter((l) => l.asterisco).map((l) => l.jogador.nome)).toEqual(["Carla"]);
  });

  it("no anual considera só o ano selecionado", () => {
    const a2025 = montarClassificacao(base, { tipo: "anual", ano: 2025 });
    expect(a2025.find((l) => l.jogador.id === "julio")?.asterisco).toBe(true);
    const a2026 = montarClassificacao(base, { tipo: "anual", ano: 2026 });
    expect(a2026.find((l) => l.jogador.id === "julio")?.asterisco).toBe(false);
    expect(a2026.map((l) => l.jogador.id).sort()).toEqual(["ana", "bento", "carla", "julio"]);
  });
});

describe("BDD-20: totais ponderados e período vazio (CA-13)", () => {
  it("calcula o AP total por soma de PG dividida pela soma de PD", () => {
    const totais = calcularTotais([
      jogador("ana", "Ana", [10, 10]),
      jogador("bento", "Bento", [0, 90]),
    ].map((j) => ({ pg: j.geral.pg, pd: j.geral.pd })));
    expect(totais).toEqual({ pg: 10, pd: 100, ap: 10 });
  });

  it("retorna AP indefinido quando não há PD", () => {
    expect(calcularTotais([])).toEqual({ pg: 0, pd: 0, ap: null });
  });
});
