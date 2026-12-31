import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockarHealth, renderRota } from "../test/renderRota";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.doUnmock("../mocks/dadosSimulados");
  vi.resetModules();
});

function linhas(): HTMLElement[] {
  return within(screen.getByRole("list", { name: "Classificação dos jogadores" })).getAllByRole("listitem");
}

function nomesDasLinhas(): string[] {
  return linhas().map((linha) => within(linha).getByRole("heading", { level: 3 }).textContent ?? "");
}

describe("BDD-10: ranking fiel ao design a 1280 px (CA-10, CA-20)", () => {
  it("mostra cabeçalho, trilha, líder, indicadores e abas", () => {
    renderRota("/ranking");

    const cabecalho = screen.getAllByRole("banner")[0];
    expect(within(cabecalho).getByText("GUAJUGLÓRIA")).toBeInTheDocument();
    expect(within(cabecalho).getByText("POKER CLUB")).toBeInTheDocument();
    expect(within(cabecalho).getByText("Acesso atual:")).toBeInTheDocument();
    expect(within(cabecalho).getByText("ORGANIZADOR")).toBeInTheDocument();
    const menu = within(cabecalho).getByRole("navigation", { name: "Navegação principal" });
    expect(within(menu).getByRole("button", { name: "Ranking" })).toHaveAttribute("aria-current", "page");
    expect(within(cabecalho).getByRole("button", { name: "Nova Etapa" })).toBeInTheDocument();
    expect(within(cabecalho).getByRole("link", { name: "Sair" })).toHaveAttribute("href", "/login");
    const submenu = within(cabecalho).getByRole("navigation", { name: "Seções do ranking" });
    for (const item of ["Classificação Geral", "Etapas Recentes", "Mesas Finais", "Gestão do Clube"]) {
      expect(within(submenu).getByRole("button", { name: item })).toBeInTheDocument();
    }

    const trilha = screen.getByRole("navigation", { name: "Trilha de navegação" });
    expect(trilha).toHaveTextContent("Início/Temporada 2026/Ranking Oficial");

    const lider = screen.getByRole("region", { name: "Líder da Temporada" });
    expect(within(lider).getByRole("heading", { level: 1 })).toHaveTextContent('RAFAEL "GUAJU" MENDES');
    expect(within(lider).getByText("Sede GuajuGlória, RS")).toBeInTheDocument();
    expect(within(lider).getByText("Equipe Principal")).toBeInTheDocument();
    expect(within(lider).getByText("#01")).toBeInTheDocument();
    expect(within(lider).getByText("OURO")).toBeInTheDocument();
    expect(within(lider).getByRole("progressbar", { name: "Progresso de pontos na temporada" })).toHaveAttribute("aria-valuenow", "1840");
    expect(within(lider).getByText("1.840 / 2.000")).toBeInTheDocument();
    expect(within(lider).getByText("160 PTS PARA O TÍTULO ANUAL")).toBeInTheDocument();
    expect(within(lider).getByText("24")).toBeInTheDocument();
    expect(within(lider).getByText("Etapas")).toBeInTheDocument();
    expect(within(lider).getByText("11")).toBeInTheDocument();
    expect(within(lider).getByText("Mesas Finais")).toBeInTheDocument();
    expect(within(lider).getByText("62%")).toBeInTheDocument();
    expect(within(lider).getByText("Taxa ITM")).toBeInTheDocument();

    const abas = screen.getByRole("tablist", { name: "Visões do ranking" });
    expect(within(abas).getAllByRole("tab").map((aba) => aba.textContent)).toEqual(["Classificação", "Etapas", "Estatísticas"]);
    expect(screen.getByText("Temporada 2026 • 6 jogadores em destaque de 38 inscritos")).toBeInTheDocument();
    expect(screen.getByRole("main").className + screen.getByRole("main").innerHTML).toMatch(/diagonal-stripes/);
  });
});

describe("BDD-11: linhas da classificação (CA-11)", () => {
  it("mostra as 6 linhas do design na ordem #01 a #06", () => {
    renderRota("/ranking");
    const esperado = [
      ["#01", 'RAFAEL "GUAJU" MENDES', "OURO", "6 títulos na temporada • Capitão", "1.840 / 2.000", "24", "62%", "+140 pts"],
      ["#02", 'CAMILA "ALLIN" FERREIRA', "OURO", "4 títulos na temporada • Deepstack", "1.695 / 2.000", "22", "59%", "+95 pts"],
      ["#03", 'BRUNO "RIVER" COSTA', "PRATA", "3 títulos na temporada • Regular", "1.540 / 2.000", "23", "52%", "+80 pts"],
      ["#04", 'LUCAS "NUTS" OLIVEIRA', "PRATA", "2 títulos na temporada • Turbo KO", "1.410 / 2.000", "20", "48%", "+65 pts"],
      ["#05", 'THIAGO "GLÓRIA" ALMEIDA', "BRONZE", "1 título na temporada • Omaha", "1.285 / 2.000", "19", "45%", "+50 pts"],
      ["#06", 'MARINA "BLUFF" SANTOS', "BRONZE", "1 título na temporada • Bounty", "1.190 / 2.000", "18", "44%", "+40 pts"],
    ];
    const lista = linhas();
    expect(lista).toHaveLength(6);
    lista.forEach((linha, indice) => {
      for (const texto of esperado[indice]) {
        expect(within(linha).getAllByText(texto).length, `linha ${indice + 1}: ${texto}`).toBeGreaterThan(0);
      }
    });
  });
});

describe("BDD-12: dados simulados isolados (CA-12)", () => {
  it("reflete na tela um valor alterado no módulo de dados simulados", async () => {
    vi.resetModules();
    vi.doMock("../mocks/dadosSimulados", async () => {
      const original = await vi.importActual<typeof import("../mocks/dadosSimulados")>("../mocks/dadosSimulados");
      const dados = original.obterDadosRanking();
      return {
        ...original,
        obterDadosRanking: () => ({
          ...dados,
          jogadores: dados.jogadores.map((jogador, indice) =>
            indice === 0 ? { ...jogador, nome: "Jogadora", apelido: "Teste", sobrenome: "Alterada" } : jogador,
          ),
        }),
      };
    });
    const { default: AppMock } = await import("../App");
    const { render } = await import("@testing-library/react");
    const { MemoryRouter } = await import("react-router-dom");
    render(
      <MemoryRouter initialEntries={["/ranking"]}>
        <AppMock />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent('JOGADORA "TESTE" ALTERADA');
  });
});

describe("BDD-13: nenhuma chamada de API nas telas novas (CA-13)", () => {
  it("não chama fetch ao abrir e usar login e ranking", async () => {
    const usuario = userEvent.setup();
    const fetchMock = mockarHealth();
    renderRota("/login");
    await usuario.type(screen.getByLabelText("E-mail do organizador"), "a@b.com");
    await usuario.type(screen.getByLabelText("Senha de acesso"), "x");
    await usuario.click(screen.getByRole("button", { name: "Entrar no Painel" }));
    await screen.findByRole("heading", { level: 1, name: /RAFAEL/ });

    await usuario.type(screen.getByLabelText("Buscar jogador no ranking"), "camila");
    await usuario.selectOptions(screen.getByLabelText("Ordenar classificação"), "stages");
    await usuario.click(screen.getByRole("tab", { name: "Etapas" }));
    await usuario.click(screen.getByRole("tab", { name: "Estatísticas" }));
    await usuario.click(screen.getByRole("button", { name: "Nova Etapa" }));
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("BDD-14 e BDD-15: busca de jogador (CA-14)", () => {
  it("filtra pelo apelido sem diferenciar acentos e maiúsculas", async () => {
    const usuario = userEvent.setup();
    renderRota("/ranking");
    await usuario.type(screen.getByLabelText("Buscar jogador no ranking"), "gloria");
    expect(nomesDasLinhas()).toEqual(['THIAGO "GLÓRIA" ALMEIDA']);
  });

  it("filtra pelo nome sem diferenciar acentos", async () => {
    const usuario = userEvent.setup();
    renderRota("/ranking");
    await usuario.type(screen.getByLabelText("Buscar jogador no ranking"), "CAMILA");
    expect(nomesDasLinhas()).toEqual(['CAMILA "ALLIN" FERREIRA']);
  });

  it("mostra a mensagem quando nenhum jogador corresponde", async () => {
    const usuario = userEvent.setup();
    renderRota("/ranking");
    await usuario.type(screen.getByLabelText("Buscar jogador no ranking"), "xyz");
    expect(screen.queryByRole("list", { name: "Classificação dos jogadores" })).not.toBeInTheDocument();
    expect(screen.getByText("Nenhum jogador encontrado")).toBeInTheDocument();
  });
});

describe("BDD-16: ordenação (CA-15)", () => {
  it("reordena por Etapas e por Taxa ITM, com a posição acompanhando a ordem", async () => {
    const usuario = userEvent.setup();
    renderRota("/ranking");
    const ordenacao = screen.getByLabelText("Ordenar classificação");
    expect(ordenacao).toHaveValue("points");

    await usuario.selectOptions(ordenacao, "stages");
    expect(nomesDasLinhas()).toEqual([
      'RAFAEL "GUAJU" MENDES',
      'BRUNO "RIVER" COSTA',
      'CAMILA "ALLIN" FERREIRA',
      'LUCAS "NUTS" OLIVEIRA',
      'THIAGO "GLÓRIA" ALMEIDA',
      'MARINA "BLUFF" SANTOS',
    ]);
    expect(linhas().map((linha) => within(linha).getByText(/^#0\d$/).textContent)).toEqual([
      "#01", "#02", "#03", "#04", "#05", "#06",
    ]);
    expect(within(linhas()[1]).getByText("23")).toBeInTheDocument();

    await usuario.selectOptions(ordenacao, "itm");
    expect(nomesDasLinhas()).toEqual([
      'RAFAEL "GUAJU" MENDES',
      'CAMILA "ALLIN" FERREIRA',
      'BRUNO "RIVER" COSTA',
      'LUCAS "NUTS" OLIVEIRA',
      'THIAGO "GLÓRIA" ALMEIDA',
      'MARINA "BLUFF" SANTOS',
    ]);
  });
});

describe("BDD-17: abas Etapas e Estatísticas (CA-16)", () => {
  it("troca o painel exibido", async () => {
    const usuario = userEvent.setup();
    renderRota("/ranking");

    await usuario.click(screen.getByRole("tab", { name: "Etapas" }));
    const etapas = screen.getByRole("tabpanel", { name: "Etapas" });
    expect(within(etapas).getByText("Etapa #24 — Main Event")).toBeInTheDocument();
    expect(within(etapas).getByText("Etapa #23 — Deepstack 25K")).toBeInTheDocument();
    expect(within(etapas).getByText("Etapa #25 — Encerramento 2026")).toBeInTheDocument();
    expect(within(etapas).getAllByText("Ver Súmula")).toHaveLength(2);
    expect(within(etapas).getByText("Abrir Inscrições")).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Classificação dos jogadores" })).not.toBeInTheDocument();

    await usuario.click(screen.getByRole("tab", { name: "Estatísticas" }));
    const estatisticas = screen.getByRole("tabpanel", { name: "Estatísticas" });
    expect(within(estatisticas).getByText("39,4 jogadores")).toBeInTheDocument();
    expect(within(estatisticas).getByText("7 etapas seguidas")).toBeInTheDocument();
    expect(within(estatisticas).getByText("28.450 pts")).toBeInTheDocument();
  });
});

describe("BDD-18: sair leva ao login (CA-17)", () => {
  it("navega para /login", async () => {
    const usuario = userEvent.setup();
    renderRota("/ranking");
    await usuario.click(screen.getByRole("link", { name: "Sair" }));
    expect(await screen.findByRole("heading", { level: 2, name: "Entrar como organizador" })).toBeInTheDocument();
  });
});

describe("BDD-19: itens ainda sem tela ou função (CA-18)", () => {
  it("informa Disponível em breve sem sair do ranking e sem requisição", async () => {
    const usuario = userEvent.setup();
    const fetchMock = mockarHealth();
    renderRota("/ranking");

    await usuario.click(screen.getByRole("button", { name: "Calendário" }));
    expect(screen.getByRole("status")).toHaveTextContent("Disponível em breve");
    expect(screen.getByRole("heading", { level: 1, name: /RAFAEL/ })).toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Lançar Resultado" }));
    expect(screen.getByRole("status")).toHaveTextContent("Disponível em breve");

    for (const nome of ["Início", "Etapas", "Jogadores", "Classificação Geral", "Etapas Recentes", "Mesas Finais", "Gestão do Clube"]) {
      await usuario.click(screen.getByRole("button", { name: nome }));
      expect(screen.getByRole("status")).toHaveTextContent("Disponível em breve");
    }
    await usuario.click(screen.getByRole("button", { name: "Editar pontuação de Rafael Mendes" }));
    expect(screen.getByRole("status")).toHaveTextContent("Disponível em breve");

    await usuario.click(screen.getByRole("tab", { name: "Etapas" }));
    await usuario.click(screen.getAllByRole("button", { name: "Ver Súmula" })[0]);
    expect(screen.getByRole("status")).toHaveTextContent("Disponível em breve");
    await usuario.click(screen.getByRole("button", { name: "Abrir Inscrições" }));
    expect(screen.getByRole("status")).toHaveTextContent("Disponível em breve");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("BDD-23: menu acessível a 360 px (CA-22)", () => {
  it("abre o menu com os itens principais, o submenu e Sair", async () => {
    const usuario = userEvent.setup();
    renderRota("/ranking");
    const botao = screen.getByRole("button", { name: "Abrir menu" });
    expect(botao).toHaveAttribute("aria-expanded", "false");
    expect(botao.className).toMatch(/lg:hidden/);

    await usuario.click(botao);
    expect(screen.getByRole("button", { name: "Fechar menu" })).toHaveAttribute("aria-expanded", "true");
    const menu = screen.getByRole("navigation", { name: "Menu em telas estreitas" });
    for (const nome of ["Início", "Ranking", "Etapas", "Jogadores", "Calendário", "Classificação Geral", "Etapas Recentes", "Mesas Finais", "Gestão do Clube"]) {
      expect(within(menu).getByRole("button", { name: nome })).toBeVisible();
    }
    expect(within(menu).getByRole("link", { name: "Sair" })).toHaveAttribute("href", "/login");
  });
});

describe("BDD-24: nomes acessíveis (CA-23)", () => {
  it("associa rótulos aos campos e nomeia os botões de editar", () => {
    renderRota("/ranking");
    expect(screen.getByLabelText("Buscar jogador no ranking")).toBeInTheDocument();
    expect(screen.getByLabelText("Ordenar classificação")).toBeInTheDocument();
    for (const nome of ["Rafael Mendes", "Camila Ferreira", "Bruno Costa", "Lucas Oliveira", "Thiago Almeida", "Marina Santos"]) {
      expect(screen.getByRole("button", { name: `Editar pontuação de ${nome}` })).toBeInTheDocument();
    }
    const icones = document.querySelectorAll("svg");
    expect(icones.length).toBeGreaterThan(0);
    icones.forEach((icone) => expect(icone).toHaveAttribute("aria-hidden", "true"));
  });
});

describe("BDD-26: abas pelo teclado (CA-25)", () => {
  it("a seta para a direita ativa a próxima aba e move o foco", async () => {
    const usuario = userEvent.setup();
    renderRota("/ranking");
    const classificacao = screen.getByRole("tab", { name: "Classificação" });
    expect(classificacao).toHaveAttribute("aria-selected", "true");
    classificacao.focus();

    await usuario.keyboard("{ArrowRight}");
    const etapas = screen.getByRole("tab", { name: "Etapas" });
    expect(etapas).toHaveAttribute("aria-selected", "true");
    expect(etapas).toHaveFocus();
    expect(classificacao).toHaveAttribute("aria-selected", "false");
    expect(screen.getByRole("tabpanel", { name: "Etapas" })).toBeInTheDocument();

    await usuario.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Classificação" })).toHaveAttribute("aria-selected", "true");
  });
});

describe("BDD-28 e BDD-33: fotos do design e falha de carregamento (CA-27)", () => {
  it("usa as fotos locais, o escudo e as iniciais TG e MS", () => {
    renderRota("/ranking");
    const lider = screen.getByRole("img", { name: "Rafael Guaju Mendes, líder atual do ranking" });
    expect(lider.getAttribute("src")).toMatch(/image_1/);

    const lista = linhas();
    const fotos = [
      ["Rafael Mendes", /image_1/],
      ["Camila Ferreira", /image_2/],
      ["Bruno Costa", /image_3/],
      ["Lucas Oliveira", /image_4/],
    ] as const;
    fotos.forEach(([nome, arquivo], indice) => {
      expect(within(lista[indice]).getByRole("img", { name: nome }).getAttribute("src")).toMatch(arquivo);
    });
    expect(within(lista[4]).queryByRole("img")).not.toBeInTheDocument();
    expect(within(lista[4]).getByText("TG")).toBeInTheDocument();
    expect(within(lista[5]).getByText("MS")).toBeInTheDocument();

    const escudos = screen.getAllByRole("img", { name: "Escudo Poker GuajuGlória" });
    expect(escudos.length).toBeGreaterThan(0);
    for (const imagem of [...escudos, lider]) {
      expect(imagem.getAttribute("src")).not.toMatch(/^https?:/);
    }
  });

  it("mostra as iniciais quando a foto falha ao carregar", () => {
    renderRota("/ranking");
    const camila = within(linhas()[1]).getByRole("img", { name: "Camila Ferreira" });
    fireEvent.error(camila);
    expect(within(linhas()[1]).queryByRole("img", { name: "Camila Ferreira" })).not.toBeInTheDocument();
    expect(within(linhas()[1]).getByText("CF")).toBeInTheDocument();
    expect(within(linhas()[2]).getByRole("img", { name: "Bruno Costa" })).toBeInTheDocument();
  });
});
