import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import App from "../App";

export function renderRota(rota: string) {
  return render(
    <MemoryRouter initialEntries={[rota]}>
      <App />
    </MemoryRouter>,
  );
}

export function mockarHealth() {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ status: "ok", version: "0.1.0", database: "up", timestamp: new Date().toISOString() }),
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}
