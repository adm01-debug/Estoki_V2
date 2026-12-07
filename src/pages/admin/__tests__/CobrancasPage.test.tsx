import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import CobrancasPage from "@/pages/admin/CobrancasPage";
import type { Pagamento } from "@/services/pagamentosService";

const { usePagamentosMock, refetchMock } = vi.hoisted(() => ({
  usePagamentosMock: vi.fn(),
  refetchMock: vi.fn(),
}));

vi.mock("@/hooks/usePagamentos", () => ({ usePagamentos: usePagamentosMock }));
vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/layout/PageTransition", () => ({
  PageTransition: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

const cobranca: Pagamento = {
  id: "11111111-1111-1111-1111-111111111111",
  metodo: "boleto",
  origem: "edge",
  referencia_externa: "REF-123",
  valor: 1500.5,
  descricao: "Pedido de teste",
  pagador_nome: "Ana Souza",
  pagador_documento: "123.456.789-09",
  pagador_email: "ana@example.com",
  status: "pendente",
  vencimento: "2026-12-20T12:00:00Z",
  codigo_pagamento: null,
  linha_digitavel: "23793.38128 60000.000003",
  dados: { banco: "237" },
  pedido_id: null,
  tenant_id: null,
  created_at: "2026-12-07T10:00:00Z",
  updated_at: "2026-12-07T10:00:00Z",
};

function estado(parcial: Record<string, unknown>) {
  usePagamentosMock.mockReturnValue({
    data: undefined,
    isLoading: false,
    isError: false,
    refetch: refetchMock,
    ...parcial,
  });
}

describe("CobrancasPage", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
    // jsdom nao implementa o que o Radix Select usa ao abrir o menu.
    Element.prototype.hasPointerCapture = () => false;
    Element.prototype.scrollIntoView = () => {};
  });
  beforeEach(() => vi.clearAllMocks());

  it("mostra o aviso de somente consulta", () => {
    estado({ data: [] });
    render(<CobrancasPage />);
    expect(screen.getByText("Somente consulta")).toBeInTheDocument();
  });

  it("estado de carregamento", () => {
    estado({ isLoading: true });
    render(<CobrancasPage />);
    expect(screen.getByRole("status", { name: "Carregando..." })).toBeInTheDocument();
  });

  it("estado de erro com nova tentativa", async () => {
    estado({ isError: true });
    render(<CobrancasPage />);
    expect(screen.getByText("Não foi possível carregar as cobranças.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /tentar novamente/i }));
    expect(refetchMock).toHaveBeenCalledTimes(1);
  });

  it("estado vazio inicial", () => {
    estado({ data: [] });
    render(<CobrancasPage />);
    expect(screen.getByText("Nenhuma cobrança registrada")).toBeInTheDocument();
  });

  it("lista a cobrança e abre o detalhe com os dados adicionais", async () => {
    estado({ data: [cobranca] });
    render(<CobrancasPage />);
    expect(screen.getByText("Ana Souza")).toBeInTheDocument();
    expect(screen.getByText("REF-123")).toBeInTheDocument();
    expect(screen.getByText("Pendente")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Ver detalhes" }));
    const dialogo = await screen.findByRole("dialog");
    expect(within(dialogo).getByText("Detalhe da cobrança")).toBeInTheDocument();
    expect(within(dialogo).getByText("23793.38128 60000.000003")).toBeInTheDocument();
    expect(within(dialogo).getByText(/"banco": "237"/)).toBeInTheDocument();
  });

  it("não oferece nenhuma ação de gerar ou editar cobrança", () => {
    estado({ data: [cobranca] });
    render(<CobrancasPage />);
    expect(screen.queryByRole("button", { name: /gerar|criar|nova|editar|excluir/i })).toBeNull();
  });

  it("avisa quando a consulta bate no teto de 500", () => {
    estado({ data: Array.from({ length: 500 }, (_, i) => ({ ...cobranca, id: `id-${i}` })) });
    render(<CobrancasPage />);
    expect(screen.getByText(/Mostrando as 500 cobranças mais recentes/)).toBeInTheDocument();
  });

  it("filtro de status chega ao hook sem o valor 'todos'", async () => {
    estado({ data: [] });
    render(<CobrancasPage />);
    expect(usePagamentosMock).toHaveBeenLastCalledWith({
      busca: undefined,
      status: undefined,
      metodo: undefined,
      origem: undefined,
    });
    await userEvent.click(screen.getByRole("combobox", { name: "Status" }));
    await userEvent.click(await screen.findByRole("option", { name: "Pago" }));
    expect(usePagamentosMock).toHaveBeenLastCalledWith(expect.objectContaining({ status: "pago" }));
  });
});
