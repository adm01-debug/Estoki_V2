import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import CircuitBreakersPage from "../CircuitBreakersPage";
import "@testing-library/jest-dom";

// vi.mock e icado para o topo do modulo, entao os objetos mutaveis precisam nascer
// dentro do vi.hoisted para existirem quando a factory do mock roda.
const { resetApi, estado, aiStats } = vi.hoisted(() => {
  const resetApi = vi.fn();
  const estado: {
    state: "CLOSED" | "OPEN" | "HALF_OPEN";
    failures: number;
    totalCalls: number;
    totalFailures: number;
    totalSuccesses: number;
    lastFailure: number | null;
  } = {
    state: "CLOSED",
    failures: 0,
    totalCalls: 10,
    totalFailures: 1,
    totalSuccesses: 9,
    lastFailure: null,
  };
  const aiStats: typeof estado = {
    state: "OPEN",
    failures: 5,
    totalCalls: 20,
    totalFailures: 5,
    totalSuccesses: 15,
    lastFailure: Date.now(),
  };
  return { resetApi, estado, aiStats };
});

vi.mock("@/lib/circuit-breaker", () => ({
  circuits: {
    "api-estoque": {
      reset: () => resetApi("api-estoque"),
      getStats: () => ({ ...estado }),
    },
  },
}));

vi.mock("@/lib/ai-invoke", () => ({
  getAiBreakerStats: () => ({ ...aiStats }),
}));

describe("CircuitBreakersPage", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    estado.state = "CLOSED";
    aiStats.state = "OPEN";
    aiStats.lastFailure = Date.now();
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

  it("mostra 'Todos os circuitos operacionais' quando nada esta aberto", () => {
    aiStats.state = "CLOSED";
    aiStats.lastFailure = null;

    render(<CircuitBreakersPage />);

    expect(screen.getByText("Todos os circuitos operacionais")).toBeInTheDocument();
  });

  // O rotulo vem do fonte com acento corrompido ("For?ar reset"), entao a busca e por
  // substring estavel em vez do texto inteiro.
  const botoesReset = () =>
    screen.getAllByRole("button").filter((b) => /reset/i.test(b.textContent ?? ""));

  // O reset so aparece quando o circuito nao esta CLOSED e o objeto expoe `reset()`.
  // O gateway de IA (mock) nao expoe reset, entao ele nunca tem botao.
  it("so oferece reset para circuito que nao esta fechado", () => {
    const { unmount } = render(<CircuitBreakersPage />);

    expect(botoesReset()).toHaveLength(0);
    unmount();

    estado.state = "OPEN";
    render(<CircuitBreakersPage />);

    expect(botoesReset()).toHaveLength(1);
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
