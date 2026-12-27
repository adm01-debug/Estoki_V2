import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LotePrevisto } from "../../utils/chegadasPrevistas";

const { rpc, invocar, aviso } = vi.hoisted(() => ({
  rpc: vi.fn(),
  invocar: vi.fn(),
  aviso: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));
vi.mock("@/lib/edge/invoke", () => ({ invokeFn: invocar }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: aviso }) }));

import { OQueVaiChegar } from "../OQueVaiChegar";

const lote = (numero_lote: string, resto: Partial<LotePrevisto> = {}): LotePrevisto => ({
  id: numero_lote,
  numero_lote,
  status: "aguardando",
  nf_entrada: null,
  previsao_chegada: "2020-01-01",
  quantidade_pedida: 100,
  quantidade_inicial: 0,
  fornecedor: "Canecas Sul",
  recebido_em: null,
  supply_pedido_compra_id: "oc",
  ...resto,
});
const compra = {
  evento_id: "ev-1",
  numero: "OC-55",
  fornecedor: "Garrafas Norte",
  motivo: "OC OC-55: produto com SKU X-1 não está cadastrado no Estoki",
  recebido_em: "2026-12-27T10:00:00Z",
};
const abrir = (papel: string, lotes: LotePrevisto[] = []) =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <OQueVaiChegar lotes={lotes} papel={papel} />
    </QueryClientProvider>
  );

describe("OQueVaiChegar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    rpc.mockResolvedValue({ data: [], error: null });
  });

  it("separa por prazo, e o lote sem compra não aparece como atrasado", () => {
    abrir("operador", [
      lote("OC-1"),
      lote("OC-2", { previsao_chegada: null }),
      lote("CONF-1", { supply_pedido_compra_id: null }),
    ]);
    const atrasadas = screen.getByRole("region", { name: "vaiChegar.grupo.atrasadas" });
    expect(within(atrasadas).getByText("chegada.badgeAtrasado")).toBeInTheDocument();
    expect(within(atrasadas).queryByText(/CONF-1/)).toBeNull();
    expect(screen.getByRole("region", { name: "vaiChegar.grupo.semPrevisao" })).toHaveTextContent(
      "OC-2"
    );
    expect(screen.getAllByText("chegada.badgeAtrasado")).toHaveLength(1);
    expect(screen.getByText("vaiChegar.semCompra").closest("details")).toHaveTextContent("CONF-1");
    expect(screen.getAllByRole("button", { name: "chegada.registrar" })).toHaveLength(3);
  });

  it("operador não consulta as compras que não viraram lote", () => {
    abrir("operador");
    expect(screen.getByText("vaiChegar.vazio")).toBeInTheDocument();
    expect(rpc).not.toHaveBeenCalled();
  });

  it("supervisor vê a compra sem lote e o motivo, sem o botão de tentar", async () => {
    rpc.mockResolvedValue({ data: [compra], error: null });
    abrir("supervisor");
    expect(await screen.findByText(/OC-55 · Garrafas Norte/)).toBeInTheDocument();
    expect(screen.getByText(/X-1 não está cadastrado/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "vaiChegar.tentarDeNovo" })).toBeNull();
  });

  it.each([
    [true, "vaiChegar.virouLote"],
    [false, "vaiChegar.aindaNao"],
  ])("administrador tenta de novo (processado %s) e a tela diz o que houve", async (ok, titulo) => {
    rpc.mockResolvedValue({ data: [compra], error: null });
    invocar.mockResolvedValue({ success: true, data: { liberado: true, processado: ok } });
    abrir("admin");
    fireEvent.click(await screen.findByRole("button", { name: "vaiChegar.tentarDeNovo" }));
    await waitFor(() =>
      expect(aviso).toHaveBeenCalledWith(expect.objectContaining({ title: titulo }))
    );
    expect(invocar).toHaveBeenCalledWith("eventos-painel", {
      action: "reprocessar_entrada",
      evento_id: "ev-1",
    });
  });

  it("banco sem a função: a tela segue sem aviso e sem erro", async () => {
    rpc.mockResolvedValue({ data: null, error: { code: "PGRST202", message: "x" } });
    abrir("admin", [lote("OC-1")]);
    await waitFor(() => expect(rpc).toHaveBeenCalled());
    expect(screen.queryByText("vaiChegar.erroCompras")).toBeNull();
    expect(screen.getByText(/OC-1/)).toBeInTheDocument();
  });

  it("falha na consulta aparece, em vez de parecer que não há nenhuma", async () => {
    rpc.mockResolvedValue({ data: null, error: { code: "500", message: "x" } });
    abrir("admin");
    expect(await screen.findByText("vaiChegar.erroCompras")).toBeInTheDocument();
  });
});
