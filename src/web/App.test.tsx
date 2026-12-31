import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";

function renderApp() {
  return render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
}

describe("App", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("mostra o título e o status da API quando /api/health responde", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ status: "ok", version: "0.1.0", database: "up", timestamp: new Date().toISOString() }),
      }),
    );

    renderApp();

    expect(screen.getByRole("heading", { level: 1, name: "Ranking Poker Guaju Glória" })).toBeInTheDocument();
    expect(await screen.findByText("Funcionando")).toBeInTheDocument();
    expect(screen.getByText("Conectado")).toBeInTheDocument();
    expect(screen.getByText("0.1.0")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith("/api/health", expect.objectContaining({}));
  });

  it("mostra erro quando a API não responde", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("sem conexão")));

    renderApp();

    expect(await screen.findByRole("alert")).toHaveTextContent("sem conexão");
  });
});
