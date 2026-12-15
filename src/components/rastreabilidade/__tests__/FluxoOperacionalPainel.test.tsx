import { beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import "@testing-library/jest-dom";
import i18n from "@/i18n";
import { resumirFluxo } from "@/hooks/useFluxoHoje";
import { FluxoOperacionalPainel } from "../FluxoOperacionalPainel";

const EVENTOS = [
  { tipo_evento: "recebimento_nf", created_at: "2026-12-14T09:00:00.000Z" },
  { tipo_evento: "conferencia", created_at: "2026-12-14T10:30:00.000Z" },
  { tipo_evento: "triagem_fim", created_at: "2026-12-14T11:00:00.000Z" },
  { tipo_evento: "perda_confirmada", created_at: "2026-12-14T11:30:00.000Z" },
];

const { limit } = vi.hoisted(() => ({ limit: vi.fn() }));

vi.mock("@/integrations/supabase/client", () => {
  const chain = { select: () => chain, gte: () => chain, order: () => chain, limit };
  return { supabase: { from: () => chain } };
});

vi.mock("@/hooks/useRecuperacaoMateriais", () => ({
  useRecuperacaoMateriais: () => ({
    recuperacoes: [
      {
        status: "em_recuperacao",
        quantidade_original: 10,
        quantidade_recuperada: 3,
        quantidade_perda: 1,
      },
      { status: null, quantidade_original: 2, quantidade_recuperada: null, quantidade_perda: null },
      {
        status: "recuperado",
        quantidade_original: 50,
        quantidade_recuperada: 50,
        quantidade_perda: 0,
      },
    ],
    isLoading: false,
    error: null,
  }),
}));

beforeAll(async () => {
  limit.mockResolvedValue({ data: EVENTOS, error: null });
  await i18n.changeLanguage("pt-BR");
});

describe("resumirFluxo", () => {
  it("agrupa os eventos do enum nas etapas e ignora tipos sem etapa", () => {
    const etapas = resumirFluxo(EVENTOS);
    expect(etapas.map((e) => [e.etapa, e.quantidade])).toEqual([
      ["entrada", 2],
      ["triagem", 1],
      ["armazenagem", 0],
      ["separacao", 0],
      ["expedicao", 0],
      ["entrega", 0],
    ]);
    expect(etapas[0].ultimo).toBe("2026-12-14T10:30:00.000Z");
  });
});

describe("FluxoOperacionalPainel", () => {
  it("mostra contagens reais de hoje, peças retidas e abre o setor de conserto", async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter initialEntries={["/rastreabilidade"]}>
          <Routes>
            <Route path="/rastreabilidade" element={<FluxoOperacionalPainel />} />
            <Route path="/setor-conserto" element={<p>pagina-conserto</p>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );

    const entrada = await screen.findByTestId("etapa-entrada");
    expect(within(entrada).getByText(/2 eventos/)).toBeInTheDocument();
    expect(
      within(screen.getByTestId("etapa-expedicao")).getByText("0 eventos")
    ).toBeInTheDocument();
    expect(screen.getByText("4 eventos registrados hoje")).toBeInTheDocument();
    expect(screen.queryByText(/75%/)).not.toBeInTheDocument();
    // 10-3-1 + 2 = 8; o "recuperado" não conta
    expect(screen.getByTestId("pecas-retidas")).toHaveTextContent("8");

    await userEvent.click(screen.getByRole("button", { name: "Ver itens retidos" }));
    expect(await screen.findByText("pagina-conserto")).toBeInTheDocument();
  });
});
