import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AdminTelemetriaPage from "../AdminTelemetriaPage";
import { supabase } from "@/integrations/supabase/client";
import "@testing-library/jest-dom";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: vi.fn() },
}));

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const logCustom = vi.fn();
vi.mock("@/hooks/useAuditLog", () => ({
  useAuditLog: () => ({ log: { custom: logCustom } }),
}));

vi.mock("@/components/admin/telemetry/TelemetryCharts", () => ({
  TelemetryCharts: () => null,
}));

const from = supabase.from as unknown as ReturnType<typeof vi.fn>;

/** Builder encadeável: resolve a lista vazia da consulta principal. */
function construtorLista() {
  const alvo: Record<string, unknown> = {};
  const encadeia = () => alvo;
  for (const metodo of ["select", "gte", "lte", "order", "limit", "eq"]) {
    alvo[metodo] = vi.fn(encadeia);
  }
  // A consulta principal é aguardada direto (thenable), sem .then explícito.
  alvo.then = (resolve: (v: unknown) => unknown) =>
    Promise.resolve({ data: [], error: null }).then(resolve);
  return alvo;
}

const contar = vi.fn();
const apagar = vi.fn();

function construtorContagem(total: number) {
  return {
    select: vi.fn(() => ({ lt: vi.fn(() => contar()) })),
    delete: vi.fn(() => ({ lt: vi.fn(() => ({ select: vi.fn(() => apagar()) })) })),
    total,
  };
}

const cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } });

const renderizar = () =>
  render(
    <QueryClientProvider client={cliente}>
      <AdminTelemetriaPage />
    </QueryClientProvider>
  );

describe("AdminTelemetriaPage — Limpar +7d", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    cliente.clear();
    contar.mockResolvedValue({ count: 42, error: null });
    apagar.mockResolvedValue({ error: null });
    const lista = construtorLista();
    const contagem = construtorContagem(42);
    from.mockImplementation(() => ({ ...lista, ...contagem }));
  });

  it("clicar no botão não apaga nada: só abre a confirmação com a contagem", async () => {
    renderizar();
    const botao = await screen.findByRole("button", { name: /Limpar \+7d/i });
    await userEvent.click(botao);

    await waitFor(() => expect(contar).toHaveBeenCalledTimes(1));
    expect(await screen.findByText(/42 registro/i)).toBeInTheDocument();
    expect(apagar).not.toHaveBeenCalled();
    expect(logCustom).not.toHaveBeenCalled();
  });

  it("confirmar apaga e registra a auditoria com a contagem", async () => {
    renderizar();
    await userEvent.click(await screen.findByRole("button", { name: /Limpar \+7d/i }));
    await userEvent.click(await screen.findByRole("button", { name: /Apagar definitivamente/i }));

    await waitFor(() => expect(apagar).toHaveBeenCalledTimes(1));
    expect(logCustom).toHaveBeenCalledWith(
      "delete",
      "query_telemetry",
      expect.objectContaining({ removidos: 42 })
    );
  });

  it("cancelar não apaga nem audita", async () => {
    renderizar();
    await userEvent.click(await screen.findByRole("button", { name: /Limpar \+7d/i }));
    await userEvent.click(await screen.findByRole("button", { name: /^Cancelar$/i }));

    await waitFor(() => expect(screen.queryByText(/42 registro/i)).not.toBeInTheDocument());
    expect(apagar).not.toHaveBeenCalled();
    expect(logCustom).not.toHaveBeenCalled();
  });
});
