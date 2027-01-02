import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const order = vi.fn();
const range = vi.fn();
const select = vi.fn();
const from = vi.fn();
const toastSucesso = vi.fn();
const toastAviso = vi.fn();
const unparse = vi.fn(() => "a,b\n1,2");

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: (...args: unknown[]) => from(...args) },
}));

vi.mock("sonner", () => ({
  toast: {
    success: (...a: unknown[]) => toastSucesso(...a),
    warning: (...a: unknown[]) => toastAviso(...a),
    info: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("papaparse", () => ({
  default: { unparse: (...a: unknown[]) => unparse(...a) },
}));

import { ExportSection, LIMITE_MAXIMO_EXPORT } from "../ExportSection";

/** Cada chamada de range devolve `tamanho` linhas, até o teto pedido no teste. */
function montarCadeia(totalLinhas: number) {
  range.mockImplementation((de: number, ate: number) => {
    const inicio = de as number;
    const fim = Math.min(ate as number, totalLinhas - 1);
    const quantidade = Math.max(0, fim - inicio + 1);
    return Promise.resolve({
      data: Array.from({ length: quantidade }, (_, i) => ({ id: inicio + i })),
      error: null,
    });
  });
  order.mockReturnValue({ range });
  select.mockReturnValue({ order });
  from.mockReturnValue({ select });
}

describe("ExportSection — paginacao (F423)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // jsdom não implementa; evita erro no download
    URL.createObjectURL = vi.fn(() => "blob:x");
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => vi.restoreAllMocks());

  it("lote de prova nao sai na planilha (E314)", async () => {
    const user = userEvent.setup();
    montarCadeia(0);
    range.mockResolvedValue({
      data: [
        { numero_lote: "LOTE-9", eh_teste: false },
        { numero_lote: "CONF-1", eh_teste: true },
      ],
      error: null,
    });
    render(<ExportSection />);

    await user.click(screen.getAllByRole("button", { name: /exportar/i })[0]);

    await waitFor(() => expect(toastSucesso).toHaveBeenCalled());
    expect(unparse).toHaveBeenCalledWith([{ numero_lote: "LOTE-9", eh_teste: false }]);
  });

  it("pagina ate a ultima linha em vez de cortar em 5.000", async () => {
    const user = userEvent.setup();
    montarCadeia(1200);
    render(<ExportSection />);

    const botoes = screen.getAllByRole("button", { name: /exportar/i });
    await user.click(botoes[0]);

    await waitFor(() => expect(toastSucesso).toHaveBeenCalled());
    // 3 paginas: 500 + 500 + 200
    expect(range).toHaveBeenCalledTimes(3);
    expect(unparse).toHaveBeenCalledWith(
      expect.arrayContaining([expect.objectContaining({ id: 1199 })])
    );
    expect(unparse.mock.calls[0][0]).toHaveLength(1200);
    expect(toastAviso).not.toHaveBeenCalled();
  });

  it("avisa quando atinge o teto de seguranca", async () => {
    const user = userEvent.setup();
    montarCadeia(LIMITE_MAXIMO_EXPORT + 5000);
    render(<ExportSection />);

    const botoes = screen.getAllByRole("button", { name: /exportar/i });
    await user.click(botoes[0]);

    await waitFor(() => expect(toastAviso).toHaveBeenCalled());
    expect(toastAviso.mock.calls[0][0]).toContain(String(LIMITE_MAXIMO_EXPORT));
    expect(toastSucesso).not.toHaveBeenCalled();
  });

  it("ordena por created_at decrescente para o recorte ser deterministico", async () => {
    const user = userEvent.setup();
    montarCadeia(10);
    render(<ExportSection />);

    const botoes = screen.getAllByRole("button", { name: /exportar/i });
    await user.click(botoes[0]);

    await waitFor(() => expect(order).toHaveBeenCalled());
    expect(order).toHaveBeenCalledWith("created_at", { ascending: false });
  });
});
