import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import fotoAna from "../assets/image_1.png";
import { mockarHealth, renderRota } from "../test/renderRota";
import type { DadosRanking, JogadorRanking } from "../mocks/dadosSimulados";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.doUnmock("../mocks/dadosSimulados");
  vi.resetModules();
});

function lista(): HTMLElement {
  return screen.getByRole("list", { name: "Classificação dos jogadores" });
}

function linhas(): HTMLElement[] {
  return within(lista()).getAllByRole("listitem");
}

function nomes(): string[] {
  return linhas().map((l) => (within(l).getByRole("heading", { level: 3 }).textContent ?? "").toUpperCase());
}

function posicoes(): string[] {
  return linhas().map((l) => within(l).getByTestId("posicao").textContent ?? "");
}

function valores(linha: HTMLElement) {
  return {
    pg: within(linha).getByTestId("pg").textContent,
    pd: within(linha).getByTestId("pd").textContent,
    ap: within(linha).getByTestId("ap").textContent,
  };
}

function totais() {
  const linha = screen.getByTestId("totais");
  return {
    rotulo: within(linha).getByTestId("totais-rotulo").textContent,
    pg: within(linha).getByTestId("pg").textContent,
    pd: within(linha).getByTestId("pd").textContent,
    ap: within(linha).getByTestId("ap").textContent,
  };
}

async function abrirAnual(usuario: ReturnType<typeof userEvent.setup>) {
  await usuario.click(screen.getByRole("button", { name: /^Anual/ }));
}

function j(
  id: string,
  nome: string,
  geral: [number, number],
  anos: Record<number, [number, number]> = {},
  extra: Partial<JogadorRanking> = {},
): JogadorRanking {
  return {
    id,
    nome,
    geral: { pg: geral[0], pd: geral[1] },
    anos: Object.fromEntries(Object.entries(anos).map(([ano, [pg, pd]]) => [ano, { pg, pd }])),
    ...extra,
  };
}

async function renderComDados(jogadores: JogadorRanking[], anosDisponiveis = [2026], rota = "/ranking") {
  vi.resetModules();
  vi.doMock("../mocks/dadosSimulados", async () => {
    const original = await vi.importActual<typeof import("../mocks/dadosSimulados")>("../mocks/dadosSimulados");
    const dados: DadosRanking = { ...original.obterDadosRanking(), jogadores, anosDisponiveis };
    return { ...original, obterDadosRanking: () => dados };
  });
  const { default: AppMock } = await import("../App");
  const { render } = await import("@testing-library/react");
  const { MemoryRouter } = await import("react-router-dom");
  return render(
    <MemoryRouter initialEntries={[rota]}>
      <AppMock />
    </MemoryRouter>,
  );
}

describe("BDD-01: exibir os dados do Geral (CA-01)", () => {
  it("mostra os 14 jogadores do quadro com PG e PD, sem os fictícios e sem modelo de jogo", () => {
    const fetchMock = mockarHealth();
    renderRota("/ranking");
    const esperado: Array<[string, string, string]> = [
      ["CAROLINE*", "785", "1.250"],
      ["THOR", "1.215", "1.950"],
      ["BRUNA", "600", "1.020"],
      ["ROBERTO", "1.055", "1.830"],
      ["CINTHIA", "440", "760"],
      ["JOÃO", "725", "1.450"],
      ["LUAN", "210", "420"],
      ["JULIO", "70", "140"],
      ["JADINE", "180", "450"],
      ["YAGO", "40", "100"],
      ["DIGO", "110", "300"],
      ["LUCAS", "430", "1.260"],
      ["EMANUELL*", "20", "60"],
      ["RAFAEL", "510", "1.660"],
    ];
    expect(linhas()).toHaveLength(14);
    linhas().forEach((linha, i) => {
      expect(within(linha).getByRole("heading", { level: 3 }).textContent?.toUpperCase()).toBe(esperado[i][0]);
      expect(valores(linha).pg).toBe(esperado[i][1]);
      expect(valores(linha).pd).toBe(esperado[i][2]);
    });
    for (const ficticio of [/CAMILA/, /BRUNO/, /THIAGO/, /MARINA/]) {
      expect(screen.queryByText(ficticio)).not.toBeInTheDocument();
    }
    expect(screen.queryByLabelText(/modelo de jogo/i)).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("BDD-03: alternar entre Geral e anual (CA-02)", () => {
  it("abre no Geral e alterna para Anual 2026 e de volta", async () => {
    const usuario = userEvent.setup();
    renderRota("/ranking");
    expect(screen.getByRole("button", { name: /^Geral/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("tab", { name: "Classificação" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Etapas" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Estatísticas" })).toBeInTheDocument();
    expect(nomes()[0]).toBe("CAROLINE*");
    expect(screen.queryByLabelText("Ano")).not.toBeInTheDocument();

    await abrirAnual(usuario);
    expect(screen.getByRole("button", { name: /^Anual/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /^Geral/ })).toHaveAttribute("aria-pressed", "false");
    const ano = screen.getByLabelText("Ano");
    expect(ano).toHaveValue("2026");
    expect(within(ano).getAllByRole("option").map((o) => o.textContent)).toEqual(["2026"]);
    expect(nomes()[0]).toBe("THOR");
    expect(valores(linhas()[0])).toMatchObject({ pg: "260", pd: "410" });
    expect(linhas()).toHaveLength(10);
    for (const ausente of ["LUAN", "JULIO", "YAGO", "DIGO"]) expect(nomes()).not.toContain(ausente);

    await usuario.click(screen.getByRole("button", { name: /^Geral/ }));
    expect(nomes()[0]).toBe("CAROLINE*");
  });
});

describe("BDD-04: linha com os dados do quadro (CA-03)", () => {
  it("mostra posição, imagem, nome e PG, PD e AP, sem as métricas antigas", () => {
    renderRota("/ranking");
    const caroline = linhas()[0];
    expect(within(caroline).getByTestId("posicao")).toHaveTextContent("#01");
    expect(within(caroline).getByText("CA", { selector: "[aria-hidden=true]" })).toBeInTheDocument();
    expect(within(caroline).getByRole("heading", { level: 3 })).toHaveTextContent(/CAROLINE\*/i);
    expect(valores(caroline)).toEqual({ pg: "785", pd: "1.250", ap: "63%" });
    const texto = caroline.textContent ?? "";
    for (const antigo of ["PTS", "Etapas", "ITM", "pts", "undefined"]) expect(texto).not.toContain(antigo);
    expect(texto).not.toMatch(/""|“”/);
    expect(within(caroline).queryByTestId("informacoes-adicionais")).not.toBeInTheDocument();
  });
});

describe("BDD-05: jogador com informações adicionais (CA-03)", () => {
  it("mostra apelido, selo e subtítulo abaixo do nome", async () => {
    await renderComDados([j("ana", "Ana", [60, 100], {}, { apelido: "Ás", selo: "OURO", subtitulo: "Capitã" })]);
    const ana = linhas()[0];
    const info = within(ana).getByTestId("informacoes-adicionais");
    expect(info).toHaveTextContent("Ás");
    expect(info).toHaveTextContent("OURO");
    expect(info).toHaveTextContent("Capitã");
    expect(within(ana).getByRole("heading", { level: 3 })).toHaveTextContent(/^ANA$/i);
    expect(valores(ana)).toEqual({ pg: "60", pd: "100", ap: "60%" });
    const html = ana.innerHTML;
    expect(html.indexOf("ANA")).toBeLessThan(html.indexOf("informacoes-adicionais"));
    expect(html.indexOf("informacoes-adicionais")).toBeLessThan(html.indexOf('data-testid="pg"'));
  });
});

describe("BDD-06 e BDD-07: iniciais e foto (CA-04)", () => {
  it("Caroline mostra CA nos dois períodos e Ana mostra a foto com alt Ana", async () => {
    const usuario = userEvent.setup();
    await renderComDados([
      j("caroline", "Caroline", [785, 1250], { 2026: [30, 60] }),
      j("ana", "Ana", [60, 100], { 2026: [60, 100] }, { foto: fotoAna }),
    ]);
    const carolineGeral = linhas().find((l) =>
      within(l).getByRole("heading", { level: 3 }).textContent?.toUpperCase().startsWith("CAROLINE"),
    )!;
    const anaGeral = linhas().find((l) => within(l).getByRole("heading", { level: 3 }).textContent?.toUpperCase() === "ANA")!;
    expect(within(carolineGeral).getByText("CA", { selector: "[aria-hidden=true]" })).toBeInTheDocument();
    expect(within(anaGeral).getByRole("img", { name: "Ana" })).toHaveAttribute("src", fotoAna);
    await abrirAnual(usuario);
    const caroline = linhas().find((l) => within(l).getByRole("heading", { level: 3 }).textContent?.toUpperCase().startsWith("CAROLINE"))!;
    expect(within(caroline).getByText("CA", { selector: "[aria-hidden=true]" })).toBeInTheDocument();
    expect(screen.getAllByRole("img", { name: "Ana" }).length).toBeGreaterThan(0);
  });

  it("mostra as iniciais AN quando a foto de Ana falha", async () => {
    await renderComDados([j("ana", "Ana", [60, 100], {}, { foto: fotoAna })]);
    fireEvent.error(within(linhas()[0]).getByRole("img", { name: "Ana" }));
    expect(within(linhas()[0]).queryByRole("img", { name: "Ana" })).not.toBeInTheDocument();
    expect(within(linhas()[0]).getByText("AN")).toBeInTheDocument();
  });
});

describe("BDD-08: valores e legenda (CA-05)", () => {
  it("mostra Thor com PG e PD em pt-BR e a legenda abaixo da classificação", () => {
    renderRota("/ranking");
    expect(valores(linhas()[1])).toMatchObject({ pg: "1.215", pd: "1.950" });
    const legenda = screen.getByRole("region", { name: "Legenda" });
    expect(legenda).toHaveTextContent("PG = pontos ganhos (10 por adversário derrotado)");
    expect(legenda).toHaveTextContent("PD = pontos disputados (10 por adversário)");
    expect(legenda).toHaveTextContent("AP = aproveitamento (PG/PD × 100)");
    expect(legenda).toHaveTextContent("* = PD insuficientes (mínimo de 100 por ano)");
  });
});

describe("BDD-09: AP calculado na tela (CA-06)", () => {
  it("recalcula o AP quando o PG do módulo muda", async () => {
    await renderComDados([j("caroline", "Caroline", [625, 1250])]);
    expect(valores(linhas()[0]).ap).toBe("50%");
  });
});

describe("BDD-10: jogador sem pontos disputados (CA-07)", () => {
  it("mostra AP — e sem asterisco para PD = 0, no anual e no Geral", async () => {
    const usuario = userEvent.setup();
    await renderComDados([
      j("zeca", "Zeca", [0, 0], { 2026: [0, 0] }),
      j("ana", "Ana", [0, 100], { 2026: [0, 100] }),
    ]);
    await abrirAnual(usuario);
    expect(nomes()).toEqual(["ANA", "ZECA"]);
    expect(posicoes()).toEqual(["#01", "#02"]);
    expect(valores(linhas()[0]).ap).toBe("0%");
    expect(valores(linhas()[1])).toEqual({ pg: "0", pd: "0", ap: "—" });
    expect(nomes().join()).not.toContain("*");
    await usuario.click(screen.getByRole("button", { name: /^Geral/ }));
    const zeca = linhas().find((l) => within(l).getByRole("heading", { level: 3 }).textContent?.toUpperCase() === "ZECA")!;
    expect(zeca).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/NaN|Infinity/);
  });
});

describe("BDD-11: limite anual (CA-08)", () => {
  it("marca asterisco só com PD entre 1 e 99, com descrição acessível", async () => {
    const usuario = userEvent.setup();
    await renderComDados([
      j("elisa", "Elisa", [1, 1], { 2026: [1, 1] }),
      j("ana", "Ana", [45, 90], { 2026: [45, 90] }),
      j("bento", "Bento", [50, 99], { 2026: [50, 99] }),
      j("carla", "Carla", [50, 100], { 2026: [50, 100] }),
      j("daniel", "Daniel", [50, 110], { 2026: [50, 110] }),
    ]);
    await abrirAnual(usuario);
    const marcados = nomes().filter((n) => n.endsWith("*")).map((n) => n.replace("*", "")).sort();
    expect(marcados).toEqual(["ANA", "BENTO", "ELISA"]);
    const ana = linhas().find((l) => within(l).getByRole("heading", { level: 3 }).textContent?.toUpperCase() === "ANA*")!;
    const asterisco = within(ana).getByText("*");
    expect(asterisco).toHaveAttribute("title", "PD insuficientes (mínimo de 100 por ano)");
    expect(asterisco).toHaveAccessibleName("PD insuficientes (mínimo de 100 por ano)");
  });
});

describe("BDD-12 e BDD-13: asteriscos do quadro (CA-08, CA-09)", () => {
  it("em 2026 só Caroline e Emanuell têm asterisco", async () => {
    const usuario = userEvent.setup();
    renderRota("/ranking");
    await abrirAnual(usuario);
    expect(nomes().filter((n) => n.endsWith("*"))).toEqual(["CAROLINE*", "EMANUELL*"]);
  });

  it("no Geral só Caroline e Emanuell têm asterisco; Julio, Yago e Digo não", () => {
    renderRota("/ranking");
    expect(nomes().filter((n) => n.endsWith("*"))).toEqual(["CAROLINE*", "EMANUELL*"]);
    for (const nome of ["JULIO", "YAGO", "DIGO"]) expect(nomes()).toContain(nome);
  });
});

describe("BDD-14 e BDD-15: ordem oficial (CA-10)", () => {
  it("reproduz a ordem do Geral e a de 2026", async () => {
    const usuario = userEvent.setup();
    renderRota("/ranking");
    expect(nomes()).toEqual([
      "CAROLINE*", "THOR", "BRUNA", "ROBERTO", "CINTHIA", "JOÃO", "LUAN", "JULIO", "JADINE", "YAGO", "DIGO", "LUCAS", "EMANUELL*", "RAFAEL",
    ]);
    expect(posicoes()).toEqual(Array.from({ length: 14 }, (_, i) => "#" + String(i + 1).padStart(2, "0")));
    await abrirAnual(usuario);
    expect(nomes()).toEqual(["THOR", "BRUNA", "JOÃO", "ROBERTO", "CINTHIA", "CAROLINE*", "JADINE", "LUCAS", "EMANUELL*", "RAFAEL"]);
    expect(posicoes()).toEqual(Array.from({ length: 10 }, (_, i) => "#" + String(i + 1).padStart(2, "0")));
  });
});

describe("BDD-17: ordenar por PG e por PD (CA-11)", () => {
  it("reordena mantendo a posição oficial", async () => {
    const usuario = userEvent.setup();
    renderRota("/ranking");
    const ordenacao = screen.getByLabelText("Ordenar classificação");
    expect(within(ordenacao).getAllByRole("option").map((o) => o.textContent)).toEqual([
      "Ordenar por: Aproveitamento",
      "Ordenar por: Pontos Ganhos",
      "Ordenar por: Pontos Disputados",
    ]);
    await usuario.selectOptions(ordenacao, "pg");
    expect(nomes().slice(0, 3)).toEqual(["THOR", "ROBERTO", "CAROLINE*"]);
    expect(posicoes().slice(0, 3)).toEqual(["#02", "#04", "#01"]);
    await usuario.selectOptions(ordenacao, "pd");
    expect(nomes()[0]).toBe("THOR");
    expect(valores(linhas()[0]).pd).toBe("1.950");
    await usuario.selectOptions(ordenacao, "ap");
    expect(nomes()[0]).toBe("CAROLINE*");
  });
});

describe("BDD-18: ausência de Outros e renumeração (CA-12)", () => {
  it("não mostra Outros e renumera as posições", async () => {
    const usuario = userEvent.setup();
    renderRota("/ranking");
    const geral = Object.fromEntries(nomes().map((n, i) => [n.replace("*", ""), posicoes()[i]]));
    expect(geral).toMatchObject({ JADINE: "#09", YAGO: "#10", DIGO: "#11", LUCAS: "#12", EMANUELL: "#13", RAFAEL: "#14" });
    expect(screen.queryByText(/outros/i)).not.toBeInTheDocument();
    await abrirAnual(usuario);
    const anual = Object.fromEntries(nomes().map((n, i) => [n.replace("*", ""), posicoes()[i]]));
    expect(anual).toMatchObject({ JADINE: "#07", LUCAS: "#08", EMANUELL: "#09", RAFAEL: "#10" });
    await usuario.type(screen.getByLabelText("Buscar jogador no ranking"), "Outros");
    expect(screen.getByText("Nenhum jogador encontrado")).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: /^Geral/ }));
    expect(screen.getByText("Nenhum jogador encontrado")).toBeInTheDocument();
    const dados = await vi.importActual<typeof import("../mocks/dadosSimulados")>("../mocks/dadosSimulados");
    expect(JSON.stringify(dados.obterDadosRanking()).toLowerCase()).not.toContain("outros");
  });
});

describe("BDD-19: totais do Geral e de 2026 (CA-13)", () => {
  it("mostra os totais dos jogadores exibidos", async () => {
    const usuario = userEvent.setup();
    renderRota("/ranking");
    expect(totais()).toEqual({ rotulo: "Totais — Geral", pg: "6.390", pd: "12.650", ap: "51%" });
    await abrirAnual(usuario);
    expect(totais()).toEqual({ rotulo: "Totais — 2026", pg: "1.320", pd: "2.620", ap: "50%" });
  });
});

describe("BDD-20: período vazio (CA-13)", () => {
  it("mostra a mensagem de período sem jogadores, totais zerados e sem líder", async () => {
    await renderComDados([]);
    expect(screen.getByText("Nenhum jogador cadastrado neste período")).toBeInTheDocument();
    expect(totais()).toMatchObject({ pg: "0", pd: "0", ap: "—" });
    expect(screen.queryByRole("region", { name: "Líder da Temporada" })).not.toBeInTheDocument();
  });
});

describe("BDD-21 e BDD-22: busca (CA-14)", () => {
  it("busca JOAO sem acento, mantém posição e totais e preserva o texto ao trocar de período", async () => {
    const usuario = userEvent.setup();
    renderRota("/ranking");
    const busca = screen.getByLabelText("Buscar jogador no ranking");
    await usuario.type(busca, "JOAO");
    expect(nomes()).toEqual(["JOÃO"]);
    expect(posicoes()).toEqual(["#06"]);
    expect(totais()).toEqual({ rotulo: "Totais — Geral", pg: "6.390", pd: "12.650", ap: "51%" });
    await abrirAnual(usuario);
    expect(screen.getByLabelText("Buscar jogador no ranking")).toHaveValue("JOAO");
    expect(nomes()).toEqual(["JOÃO"]);
    expect(posicoes()).toEqual(["#03"]);
    await usuario.clear(screen.getByLabelText("Buscar jogador no ranking"));
    expect(linhas()).toHaveLength(10);
  });

  it("mostra Nenhum jogador encontrado e mantém os totais", async () => {
    const usuario = userEvent.setup();
    renderRota("/ranking");
    await usuario.type(screen.getByLabelText("Buscar jogador no ranking"), "xyz");
    expect(screen.getByText("Nenhum jogador encontrado")).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Classificação dos jogadores" })).not.toBeInTheDocument();
    expect(totais()).toEqual({ rotulo: "Totais — Geral", pg: "6.390", pd: "12.650", ap: "51%" });
  });
});

describe("BDD-23: destaque acompanha o período (CA-15)", () => {
  it("mostra o líder oficial do período e os totais nos cartões", async () => {
    const usuario = userEvent.setup();
    renderRota("/ranking");
    const lider = screen.getByRole("region", { name: "Líder da Temporada" });
    expect(within(lider).getByRole("heading", { level: 1 })).toHaveTextContent(/CAROLINE\*/i);
    expect(within(lider).getByTestId("lider-pg")).toHaveTextContent("785");
    expect(within(lider).getByTestId("lider-pd")).toHaveTextContent("1.250");
    expect(within(lider).getByTestId("lider-ap")).toHaveTextContent("63%");
    const indicadores = within(lider).getByTestId("indicadores");
    expect(indicadores).toHaveTextContent("6.390");
    expect(indicadores).toHaveTextContent("12.650");
    expect(indicadores).toHaveTextContent("51%");
    expect(screen.getByText("Geral • 14 jogadores")).toBeInTheDocument();

    await abrirAnual(usuario);
    const lider2026 = screen.getByRole("region", { name: "Líder da Temporada" });
    expect(within(lider2026).getByRole("heading", { level: 1 })).toHaveTextContent(/THOR/i);
    expect(within(lider2026).getByTestId("lider-pg")).toHaveTextContent("260");
    expect(within(lider2026).getByTestId("lider-pd")).toHaveTextContent("410");
    expect(within(lider2026).getByTestId("lider-ap")).toHaveTextContent("63%");
    const ind2026 = within(lider2026).getByTestId("indicadores");
    expect(ind2026).toHaveTextContent("1.320");
    expect(ind2026).toHaveTextContent("2.620");
    expect(ind2026).toHaveTextContent("50%");
    expect(screen.getByRole("navigation", { name: "Trilha de navegação" })).toHaveTextContent("2026");
    expect(screen.getByText("2026 • 10 jogadores")).toBeInTheDocument();

    await usuario.type(screen.getByLabelText("Buscar jogador no ranking"), "Rafael");
    expect(within(screen.getByRole("region", { name: "Líder da Temporada" })).getByRole("heading", { level: 1 })).toHaveTextContent(/THOR/i);
  });
});

describe("BDD-24: período somente com jogador marcado (CA-15)", () => {
  it("mostra Ana* como líder e os totais do período", async () => {
    await renderComDados([j("ana", "Ana", [30, 60], { 2026: [30, 60] })]);
    const lider = screen.getByRole("region", { name: "Líder da Temporada" });
    expect(within(lider).getByRole("heading", { level: 1 })).toHaveTextContent(/ANA\*/i);
    const ind = within(lider).getByTestId("indicadores");
    expect(ind).toHaveTextContent("30");
    expect(ind).toHaveTextContent("60");
    expect(ind).toHaveTextContent("50%");
  });
});

describe("BDD-25 e BDD-26: estrutura responsiva (CA-16)", () => {
  it("mantém a ordem posição, imagem, nome, adicionais e PG, PD e AP em três colunas", async () => {
    await renderComDados([
      j("maria", "Maria Aparecida dos Santos Albuquerque de Oliveira", [50, 100], {}, { subtitulo: "Capitã" }),
    ]);
    const linha = linhas()[0];
    expect(linha.className).toMatch(/grid-cols-1/);
    const metricas = within(linha).getByTestId("metricas");
    expect(metricas.className).toMatch(/grid-cols-3/);
    for (const rotulo of ["PG", "PD", "AP"]) expect(within(metricas).getByText(rotulo)).toBeInTheDocument();
    expect(within(linha).getByRole("heading", { level: 3 }).className).toMatch(/break-words/);
    expect(screen.getByTestId("tema-escuro").className).toMatch(/overflow-x-hidden/);
  });
});

describe("BDD-27: navegação por teclado (CA-17)", () => {
  it("ativa Anual pelo teclado e nomeia PG, PD e AP", async () => {
    const usuario = userEvent.setup();
    renderRota("/ranking");
    const anual = screen.getByRole("button", { name: /^Anual/ });
    anual.focus();
    expect(anual).toHaveFocus();
    expect(anual.className).toMatch(/focus-visible:/);
    await usuario.keyboard("{Enter}");
    expect(anual).toHaveAttribute("aria-pressed", "true");
    expect(nomes()[0]).toBe("THOR");
    const linha = linhas()[0];
    expect(within(linha).getByText("Pontos Ganhos")).toHaveClass("sr-only");
    expect(within(linha).getByText("Pontos Disputados")).toHaveClass("sr-only");
    expect(within(linha).getByText("Aproveitamento")).toHaveClass("sr-only");
    expect(screen.getByLabelText("Período do ranking")).toBeInTheDocument();
    expect(screen.getByLabelText("Ano").className).toMatch(/focus-visible:/);
  });
});

describe("BDD-28: abas existentes e outras rotas (CA-18)", () => {
  it("mantém Etapas e mostra Estatísticas do período", async () => {
    const usuario = userEvent.setup();
    renderRota("/ranking");
    await abrirAnual(usuario);
    await usuario.click(screen.getByRole("tab", { name: "Etapas" }));
    const etapas = screen.getByRole("tabpanel", { name: "Etapas" });
    expect(within(etapas).getByText("Etapa #24 — Main Event")).toBeInTheDocument();
    expect(within(etapas).getByText("Etapa #23 — Deepstack 25K")).toBeInTheDocument();
    expect(within(etapas).getByText("Etapa #25 — Encerramento 2026")).toBeInTheDocument();
    await usuario.click(screen.getByRole("tab", { name: "Estatísticas" }));
    const stats = screen.getByRole("tabpanel", { name: "Estatísticas" });
    expect(stats).toHaveTextContent("1.320");
    expect(stats).toHaveTextContent("2.620");
    expect(stats).toHaveTextContent("50%");
    expect(stats).toHaveTextContent("10");
    expect(stats).not.toHaveTextContent("39,4");
  });
});

describe("BDD-29: ação ainda indisponível (CA-18)", () => {
  it("mostra Disponível em breve e não tem botão de editar", async () => {
    const usuario = userEvent.setup();
    const fetchMock = mockarHealth();
    renderRota("/ranking");
    await usuario.click(screen.getByRole("button", { name: "Lançar Resultado" }));
    expect(screen.getByRole("status")).toHaveTextContent("Disponível em breve");
    expect(screen.queryByRole("button", { name: /Editar pontuação/ })).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
