import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockarHealth, renderRota } from "./test/renderRota";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("BDD-29: página inicial preservada (CA-28)", () => {
  it("continua em / e mostra o título e o status da API", async () => {
    mockarHealth();
    renderRota("/");
    expect(screen.getByRole("heading", { level: 1, name: "Ranking Poker Guaju Glória" })).toBeInTheDocument();
    expect(await screen.findByText("Funcionando")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith("/api/health", expect.objectContaining({}));
  });
});

describe("BDD-32: rota desconhecida mantém o comportamento atual (CA-28)", () => {
  it.each(["/pagina-inexistente", "/status"])("mostra a página inicial atual em %s", async (rota) => {
    mockarHealth();
    renderRota(rota);
    expect(screen.getByRole("heading", { level: 1, name: "Ranking Poker Guaju Glória" })).toBeInTheDocument();
    expect(await screen.findByText("Funcionando")).toBeInTheDocument();
  });

  it("mostra a tela de login em /login", () => {
    mockarHealth();
    renderRota("/login");
    expect(screen.getByRole("heading", { level: 2, name: "Entrar como organizador" })).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("BDD-20: tema escuro padrão (CA-19)", () => {
  it.each(["/login", "/ranking"])("usa o fundo escuro do design em %s, sem alternador de tema", (rota) => {
    renderRota(rota);
    const raiz = screen.getByTestId("tema-escuro");
    expect(raiz.className).toMatch(/bg-dark-surface\b/);
    expect(raiz.className).toMatch(/text-dark-on-surface\b/);
    expect(screen.queryByRole("button", { name: /tema/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("switch", { name: /tema/i })).not.toBeInTheDocument();
  });

  it("não altera a aparência da página inicial", async () => {
    mockarHealth();
    renderRota("/");
    await screen.findByText("Funcionando");
    expect(screen.queryByTestId("tema-escuro")).not.toBeInTheDocument();
    expect(screen.getByRole("main").className).toContain("flex min-h-screen");
    const html = readFileSync(join(process.cwd(), "src/web/index.html"), "utf8");
    expect(html).toContain('<body class="bg-slate-950 text-slate-100 antialiased">');
  });
});

describe("BDD-21 e BDD-22: telas a 360 px (CA-21)", () => {
  it("empilha as colunas do login e deixa os campos ocuparem a largura", () => {
    renderRota("/login");
    const cartao = screen.getByRole("main");
    expect(cartao.className).toMatch(/\bgrid-cols-1\b/);
    expect(screen.getByLabelText("E-mail do organizador").className).toMatch(/w-full/);
    expect(screen.getByRole("button", { name: "Entrar no Painel" }).className).toMatch(/w-full/);
    expect(screen.getByTestId("tema-escuro").className).toMatch(/overflow-x-hidden/);
  });

  it("empilha as linhas do ranking abaixo de md", () => {
    renderRota("/ranking");
    const linha = within(screen.getByRole("list", { name: "Classificação dos jogadores" })).getAllByRole("listitem")[0];
    expect(linha.className).toMatch(/\bgrid-cols-1\b/);
    expect(linha.className).toMatch(/md:grid-cols-\[minmax\(0,1fr\)_auto\]/);
    expect(screen.getByTestId("tema-escuro").className).toMatch(/overflow-x-hidden/);
  });
});

function arquivosFonte(dir: string): string[] {
  return readdirSync(dir).flatMap((nome) => {
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) return arquivosFonte(caminho);
    return /\.(tsx|ts)$/.test(nome) && !/\.test\.tsx?$/.test(nome) ? [caminho] : [];
  });
}

describe("BDD-04: componentes reutilizados nas duas telas (CA-04)", () => {
  it("tem os componentes compartilhados e as telas os utilizam", () => {
    const base = join(process.cwd(), "src/web");
    const componentes = ["Button", "Card", "InputField", "Tabs", "TierBadge", "Avatar", "ProgressBar"];
    for (const nome of componentes) {
      expect(() => statSync(join(base, "components/ui", nome + ".tsx")), nome).not.toThrow();
    }
    const login = readFileSync(join(base, "pages/LoginPage.tsx"), "utf8");
    const ranking = ["pages/RankingPage.tsx", "components/ranking/RankingHeader.tsx", "components/ranking/LeaderSpotlight.tsx", "components/ranking/RankingRow.tsx"]
      .map((arquivo) => readFileSync(join(base, arquivo), "utf8"))
      .join("\n");
    for (const nome of ["Button", "Card", "InputField"]) expect(login, nome).toContain("ui/" + nome);
    for (const nome of ["Button", "Card", "InputField", "Tabs", "TierBadge", "Avatar"]) {
      expect(ranking, nome).toContain("ui/" + nome);
    }
    const todos = arquivosFonte(base).map((arquivo) => readFileSync(arquivo, "utf8")).join("\n");
    expect(todos).not.toMatch(/material-symbols|fonts\.googleapis/);
  });
});

function luminancia(hex: string): number {
  const canais = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = canais.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a: string, b: string): number {
  const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (escuro + 0.05);
}

describe("BDD-27: contraste (CA-26)", () => {
  const css = readFileSync(join(process.cwd(), "src/web/index.css"), "utf8").toLowerCase();
  const cor = (nome: string) => css.match(new RegExp("--color-" + nome + ":\\s*(#[0-9a-f]{6})"))?.[1] ?? "#000000";

  it("mantém contraste AA nas combinações de texto do design", () => {
    const fundos = ["dark-surface", "dark-surface-container-lowest", "dark-surface-container-low", "dark-surface-container", "dark-surface-container-high"];
    for (const fundo of fundos) {
      expect(contraste(cor("dark-on-surface"), cor(fundo)), fundo).toBeGreaterThanOrEqual(4.5);
      expect(contraste(cor("dark-on-surface-variant"), cor(fundo)), fundo).toBeGreaterThanOrEqual(4.5);
      expect(contraste(cor("volt-lime"), cor(fundo)), fundo).toBeGreaterThanOrEqual(4.5);
    }
    expect(contraste(cor("on-volt-lime"), cor("volt-lime"))).toBeGreaterThanOrEqual(4.5);
    expect(contraste(cor("on-gold-tier"), cor("gold-tier"))).toBeGreaterThanOrEqual(4.5);
    expect(contraste(cor("on-silver-tier"), cor("silver-tier"))).toBeGreaterThanOrEqual(4.5);
    expect(contraste(cor("on-bronze-tier"), cor("bronze-tier"))).toBeGreaterThanOrEqual(4.5);
    expect(contraste(cor("on-cyan-accent"), cor("cyan-accent"))).toBeGreaterThanOrEqual(4.5);
    expect(contraste(cor("dark-error"), cor("dark-surface-container-low"))).toBeGreaterThanOrEqual(4.5);
  });
});
