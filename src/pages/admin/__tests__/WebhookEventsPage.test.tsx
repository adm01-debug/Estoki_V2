import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import WebhookEventsPage from "@/pages/admin/WebhookEventsPage";

const { hookMock } = vi.hoisted(() => ({ hookMock: vi.fn() }));
vi.mock("@/hooks/useWebhookEvents", () => ({ useWebhookEvents: hookMock }));
vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/layout/PageTransition", () => ({
  PageTransition: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

function estado(campos: Record<string, unknown> = {}) {
  hookMock.mockReturnValue({
    eventos: [],
    total: 0,
    pageSize: 50,
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
    ...campos,
  });
}

describe("WebhookEventsPage", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
  });
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("mostra estado vazio sem eventos", () => {
    estado();
    render(<WebhookEventsPage />);
    expect(screen.getByText("Nenhum evento de webhook ainda")).toBeInTheDocument();
  });

  it("lista origem, tipo, ID externo e se foi processado", () => {
    estado({
      total: 2,
      eventos: [
        {
          id: "1",
          source: "carrier-webhooks",
          external_id: "RDN-123",
          event_type: "tracking.updated",
          payload: {},
          processed_at: "2026-12-11T02:00:00Z",
          created_at: "2026-12-11T01:59:00Z",
        },
        {
          id: "2",
          source: "webhook-handler",
          external_id: null,
          event_type: "order.created",
          payload: {},
          processed_at: null,
          created_at: "2026-12-11T01:58:00Z",
        },
      ],
    });
    render(<WebhookEventsPage />);
    expect(screen.getByText("carrier-webhooks")).toBeInTheDocument();
    expect(screen.getByText("tracking.updated")).toBeInTheDocument();
    expect(screen.getByText("RDN-123")).toBeInTheDocument();
    expect(screen.getByText("Sim")).toBeInTheDocument();
    expect(screen.getByText("Pendente")).toBeInTheDocument();
    expect(screen.getByText("2 eventos")).toBeInTheDocument();
  });

  it("mostra erro com a mensagem traduzida", () => {
    estado({ isError: true });
    render(<WebhookEventsPage />);
    expect(
      screen.getByText("Não foi possível carregar os eventos de webhook.")
    ).toBeInTheDocument();
  });
});
