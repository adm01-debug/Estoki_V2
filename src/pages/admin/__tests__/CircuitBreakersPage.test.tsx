import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import CircuitBreakersPage from "../CircuitBreakersPage";
import "@testing-library/jest-dom";

const resetApi = vi.fn();

const estado = {
  state: "CLOSED" as "CLOSED" | "OPEN" | "HALF_OPEN",
  failures: 0,
  totalCalls: 10,
  totalFailures: 1,
  totalSuccesses: 9,
  lastFailure: null as number | null,
};

vi.mock("@/lib/circuit-breaker", () => ({
  circuits: {
    "api-estoque": {
      reset: () => resetApi("api-estoque"),
      getStats: () => ({ ...estado }),
    },
  },
}));

vi.mock("@/lib/ai-invoke", () => ({
  getAiBreakerStats: () => ({
    state: "OPEN",
    failures: 5,
    totalCalls: 20,
    totalFailures: 5,
    totalSuccesses: 15,
    lastFailure: Date.now(),
  }),
}));

describe("CircuitBreakersPage", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    estado.state = "CLOSED";
    resetApi.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("lista o circuito local e o do gateway de IA", () => {
    render(<CircuitBreakersPage />);

    expect(screen.getByText("api-estoque")).toBeInTheDocument();
    expect(screen.getByText("ai-gateway (invoke)")).toBeInTheDocument();
  });

  it("conta como aberto o circuito em estado OPEN", () => {
    render(<CircuitBreakersPage />);

    expect(screen.getByText("1 circuito(s) aberto(s)")).toBeInTheDocument();
  });

  it("mostra 'Todos os circuitos operacionais' quando nada esta aberto", async () => {
    const aiInvoke = await import("@/lib/ai-invoke");
    vi.mocked(aiInvoke.getAiBreakerStats).mockReturnValue({
      state: "CLOSED",
      failures: 0,
      totalCalls: 0,
      totalFailures: 0,
      totalSuccesses: 0,
      lastFailure: null,
    });

    render(<CircuitBreakersPage />);

    expect(screen.getByText("Todos os circuitos operacionais")).toBeInTheDocument();
  });

  // O rotulo vem do fonte com acento corrompido ("For?ar reset"), entao a busca e por
  // substring estavel em vez do texto inteiro.
  const botoesReset = () =>
    screen.getAllByRole("button").filter((b) => /reset/i.test(b.textContent ?? ""));

  it("so oferece reset para circuito que nao esta fechado", () => {
    const { rerender } = render(<CircuitBreakersPage />);

    // api-estoque esta CLOSED: so o circuito de IA (OPEN) tem botao de reset
    expect(botoesReset()).toHaveLength(1);

    estado.state = "OPEN";
    rerender(<CircuitBreakersPage />);

    expect(botoesReset()).toHaveLength(2);
  });

  it("chama reset do circuito ao clicar no botao de reset", async () => {
    estado.state = "OPEN";
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<CircuitBreakersPage />);

    // o primeiro na ordem do DOM e o do circuito local
    await user.click(botoesReset()[0]);

    expect(resetApi).toHaveBeenCalledWith("api-estoque");
  });
});