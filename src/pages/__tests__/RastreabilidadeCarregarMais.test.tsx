import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Movimentacao } from "@/types/movimentacao";

const carregarMais = vi.fn();

const estado: { temMais: boolean; carregandoMais: boolean } = {
  temMais: true,
  carregandoMais: false,
};

const umaMovimentacao: Movimentacao = {
  id: "m1",
  tipo: "recebimento_nf",
  quantidade: 10,
  descricao: "Recebimento NF 123",
  created_at: new Date("2026-01-05T10:00:00Z").toISOString(),
};

vi.mock("@/hooks/useMovimentacoes", () => ({
  useMovimentacoes: () => ({
    movimentacoes: [umaMovimentacao],
    loading: false,
    error: null,
    refetch: vi.fn(),
    getMovimentacoesPorProduto: vi.fn(),
    carregarMais,
    carregandoMais: estado.carregandoMais,
    temMais: estado.temMais,
  }),
}));

vi.mock("@/components/common/SEO", () => ({ SEO: () => null }));
vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/rastreabilidade/RastreabilidadeKPIs", () => ({
  RastreabilidadeKPIs: () => null,
}));
vi.mock("@/components/rastreabilidade/FluxoOperacionalPainel", () => ({
  FluxoOperacionalPainel: () => null,
}));
vi.mock("@/components/rastreabilidade/BuscaProdutoTab", () => ({
  BuscaProdutoTab: () => null,
}));

import RastreabilidadePage from "../Rastreabilidade";

const renderizar = () =>
  render(
    <MemoryRouter>
      <RastreabilidadePage />
    </MemoryRouter>
  );

describe("Rastreabilidade — ver além das 50 primeiras movimentacoes", () => {
  beforeEach(() => carregarMais.mockClear());

  it("oferece o botao quando o servidor ainda tem paginas", async () => {
    estado.temMais = true;
    estado.carregandoMais = false;
    renderizar();

    const botao = screen.getByTestId("carregar-mais-rastreabilidade");
    await userEvent.setup().click(botao);

    expect(carregarMais).toHaveBeenCalledTimes(1);
  });

  it("some da tela quando nao ha mais paginas", () => {
    estado.temMais = false;
    estado.carregandoMais = false;
    renderizar();

    expect(screen.queryByTestId("carregar-mais-rastreabilidade")).toBeNull();
    // A movimentacao carregada continua visivel depois do corte de 50 sair.
    expect(screen.getByText("Recebimento NF 123")).toBeTruthy();
  });
});
