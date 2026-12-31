import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { version } from "../../../package.json";
import { mockarHealth, renderRota } from "../test/renderRota";

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
  sessionStorage.clear();
});

describe("BDD-05: login fiel ao design a 1280 px (CA-05, CA-20)", () => {
  it("mostra o cartão em duas colunas com todos os textos do design", () => {
    renderRota("/login");

    const identidade = screen.getByRole("region", { name: "Identidade Poker GuajuGlória" });
    expect(within(identidade).getByText("POKER GUAJUGLÓRIA")).toBeInTheDocument();
    expect(within(identidade).getByText("TEMPORADA 2026")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "PAINEL DA DIRETORIA" })).toBeInTheDocument();
    expect(within(identidade).getByText("24")).toBeInTheDocument();
    expect(within(identidade).getByText("Etapas concluídas")).toBeInTheDocument();
    expect(within(identidade).getByText("38")).toBeInTheDocument();
    expect(within(identidade).getByText("Jogadores ativos")).toBeInTheDocument();

    expect(screen.getByText("ACESSO RESTRITO")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Entrar como organizador" })).toBeInTheDocument();
    expect(screen.getByLabelText("E-mail do organizador")).toBeInTheDocument();
    expect(screen.getByLabelText("Senha de acesso")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Manter sessão conectada" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Esqueci minha senha" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Entrar no Painel" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voltar para o Ranking" })).toHaveAttribute("href", "/ranking");
    expect(screen.getByText(`GUAJUGLÓRIA v${version}`)).toBeInTheDocument();

    const cartao = screen.getByRole("main");
    expect(cartao?.className).toMatch(/lg:grid-cols-12/);
    expect(identidade.className).toMatch(/lg:col-span-5/);
  });
});

describe("BDD-06: mostrar e ocultar senha (CA-06)", () => {
  it("alterna a visibilidade da senha e o nome acessível do botão", async () => {
    const usuario = userEvent.setup();
    renderRota("/login");
    const senha = screen.getByLabelText("Senha de acesso");
    await usuario.type(senha, "segredo");
    expect(senha).toHaveAttribute("type", "password");

    await usuario.click(screen.getByRole("button", { name: "Mostrar senha" }));
    expect(senha).toHaveAttribute("type", "text");
    expect(screen.queryByRole("button", { name: "Mostrar senha" })).not.toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Ocultar senha" }));
    expect(senha).toHaveAttribute("type", "password");
    expect(screen.getByRole("button", { name: "Mostrar senha" })).toBeInTheDocument();
  });
});

describe("BDD-07: entrar leva ao ranking sem autenticação (CA-07, CA-13)", () => {
  it("navega para /ranking sem requisição e sem gravar a senha", async () => {
    const usuario = userEvent.setup();
    const fetchMock = mockarHealth();
    renderRota("/login");

    await usuario.type(screen.getByLabelText("E-mail do organizador"), "diretoria@guajugloria.com.br");
    await usuario.type(screen.getByLabelText("Senha de acesso"), "senha-secreta");
    await usuario.click(screen.getByRole("button", { name: "Entrar no Painel" }));

    expect(await screen.findByRole("heading", { level: 1, name: /RAFAEL "GUAJU" MENDES/ })).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(window.location.href).not.toContain("senha-secreta");
    expect(JSON.stringify(localStorage)).not.toContain("senha-secreta");
    expect(JSON.stringify(sessionStorage)).not.toContain("senha-secreta");
    expect(document.cookie).not.toContain("senha-secreta");
  });
});

describe("BDD-08: campos obrigatórios no login (CA-08)", () => {
  it("não navega com a senha vazia e anuncia a mensagem junto ao campo", async () => {
    const usuario = userEvent.setup();
    renderRota("/login");

    await usuario.type(screen.getByLabelText("E-mail do organizador"), "diretoria@guajugloria.com.br");
    await usuario.click(screen.getByRole("button", { name: "Entrar no Painel" }));

    expect(screen.getByRole("heading", { level: 2, name: "Entrar como organizador" })).toBeInTheDocument();
    const senha = screen.getByLabelText("Senha de acesso");
    expect(senha).toHaveAttribute("aria-invalid", "true");
    const idErro = senha.getAttribute("aria-describedby");
    expect(idErro).toBeTruthy();
    const erro = document.getElementById(idErro!.split(" ")[0]);
    expect(erro).toHaveTextContent(/obrigat/i);
    expect(screen.getAllByRole("alert").some((el) => /senha.*obrigat/i.test(el.textContent ?? ""))).toBe(true);
  });

  it("não navega com o e-mail vazio e mostra a mensagem junto ao e-mail", async () => {
    const usuario = userEvent.setup();
    renderRota("/login");

    await usuario.type(screen.getByLabelText("Senha de acesso"), "segredo");
    await usuario.click(screen.getByRole("button", { name: "Entrar no Painel" }));

    expect(screen.getByRole("heading", { level: 2, name: "Entrar como organizador" })).toBeInTheDocument();
    const email = screen.getByLabelText("E-mail do organizador");
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Senha de acesso")).not.toHaveAttribute("aria-invalid", "true");
  });
});

describe("BDD-09: voltar para o ranking e esqueci a senha (CA-09)", () => {
  it("volta para o ranking e informa que a recuperação ainda não está disponível", async () => {
    const usuario = userEvent.setup();
    renderRota("/login");

    await usuario.click(screen.getByRole("button", { name: "Esqueci minha senha" }));
    expect(screen.getByRole("heading", { level: 2, name: "Entrar como organizador" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(/ainda não está disponível/i);

    await usuario.click(screen.getByRole("link", { name: "Voltar para o Ranking" }));
    expect(await screen.findByRole("heading", { level: 1, name: /RAFAEL "GUAJU" MENDES/ })).toBeInTheDocument();
  });
});

describe("BDD-25: navegação por teclado no login (CA-24)", () => {
  it("percorre os controles na ordem com Tab e mantém foco visível", async () => {
    const usuario = userEvent.setup();
    renderRota("/login");

    const ordem = [
      screen.getByLabelText("E-mail do organizador"),
      screen.getByLabelText("Senha de acesso"),
      screen.getByRole("button", { name: "Mostrar senha" }),
      screen.getByRole("checkbox", { name: "Manter sessão conectada" }),
      screen.getByRole("button", { name: "Esqueci minha senha" }),
      screen.getByRole("button", { name: "Entrar no Painel" }),
      screen.getByRole("link", { name: "Voltar para o Ranking" }),
    ];
    for (const elemento of ordem) {
      await usuario.tab();
      expect(elemento).toHaveFocus();
      expect(elemento.className).toMatch(/focus-visible:/);
    }
  });
});
