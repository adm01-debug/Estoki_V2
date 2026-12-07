import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import AcessoIpPage from "@/pages/admin/AcessoIpPage";

const { hookMock, criarMock } = vi.hoisted(() => ({ hookMock: vi.fn(), criarMock: vi.fn() }));
vi.mock("@/hooks/useIpWhitelist", () => ({ useIpWhitelist: hookMock }));
vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/layout/PageTransition", () => ({
  PageTransition: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

function estado(lista: Record<string, unknown>) {
  hookMock.mockReturnValue({
    lista: { data: undefined, isLoading: false, isError: false, refetch: vi.fn(), ...lista },
    criar: { isPending: false, mutateAsync: criarMock },
    alternar: { mutateAsync: vi.fn() },
    excluir: { mutateAsync: vi.fn() },
  });
}

describe("AcessoIpPage", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
  });
  beforeEach(() => {
    vi.clearAllMocks();
    criarMock.mockResolvedValue(undefined);
  });

  it("mostra o aviso de que a lista ainda não bloqueia o login", () => {
    estado({ data: [] });
    render(<AcessoIpPage />);
    expect(screen.getByText("Cadastro apenas")).toBeInTheDocument();
    expect(screen.getByText("Nenhum IP cadastrado")).toBeInTheDocument();
  });

  it("mostra erro com tentar novamente", () => {
    estado({ isError: true });
    render(<AcessoIpPage />);
    expect(screen.getByText("Não foi possível carregar a lista de IPs.")).toBeInTheDocument();
  });

  it("lista os IPs cadastrados", () => {
    estado({
      data: [
        {
          id: "1",
          ip_address: "203.0.113.10",
          description: "Matriz",
          created_at: "2026-12-07T10:00:00Z",
          expires_at: null,
          is_active: true,
          created_by: null,
        },
      ],
    });
    render(<AcessoIpPage />);
    expect(screen.getByText("203.0.113.10")).toBeInTheDocument();
    expect(screen.getByText("Matriz")).toBeInTheDocument();
    expect(screen.getByText("Sem expiração")).toBeInTheDocument();
  });

  it("valida o IP e só envia quando válido", async () => {
    estado({ data: [] });
    render(<AcessoIpPage />);
    const campo = screen.getByLabelText("Endereço IP ou faixa");
    await userEvent.type(campo, "999.1.1.1");
    expect(screen.getByText(/Informe um IPv4\/IPv6 válido/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Adicionar" })).toBeDisabled();
    await userEvent.clear(campo);
    await userEvent.type(campo, "203.0.113.10");
    await userEvent.click(screen.getByRole("button", { name: "Adicionar" }));
    expect(criarMock).toHaveBeenCalledWith(expect.objectContaining({ ip: "203.0.113.10" }));
  });
});
