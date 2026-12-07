import { describe, it, expect, vi, beforeEach } from "vitest";
import { estoqueSegurancaService, ParametrosSegurancaSchema } from "./estoqueSegurancaService";
import { invokeFn } from "@/lib/edge/invoke";
import { supabase } from "@/integrations/supabase/client";

vi.mock("@/lib/edge/invoke", () => ({ invokeFn: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: vi.fn() } }));

const resposta = {
  success: true,
  function: "safety-stock",
  total_produtos: 20992,
  total_abaixo_do_seguro: 1,
  total_abaixo_do_ponto: 1,
  produtos: [
    {
      produto_id: "p-1",
      sku: "SKU-1",
      nome: "Camiseta",
      giro_mensal: 30,
      estoque_atual: 2,
      estoque_seguranca: 45,
      ponto_pedido: 60,
      estoque_maximo: null,
      abaixo_do_seguro: true,
      abaixo_do_ponto: true,
      quantidade_sugerida: 58,
    },
  ],
  timestamp: "2026-12-07T00:00:00Z",
};

describe("estoqueSegurancaService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("calcular chama a edge com somente_abaixo=true (evita ~21 mil linhas)", async () => {
    vi.mocked(invokeFn).mockResolvedValue(resposta);
    const r = await estoqueSegurancaService.calcular({ fator_seguranca: 2, lead_time_dias: 10 });
    expect(invokeFn).toHaveBeenCalledWith("safety-stock", {
      fator_seguranca: 2,
      lead_time_dias: 10,
      somente_abaixo: true,
    });
    expect(r.produtos[0].quantidade_sugerida).toBe(58);
  });

  it("calcular rejeita resposta fora do contrato", async () => {
    vi.mocked(invokeFn).mockResolvedValue({ success: true, produtos: "x" });
    await expect(
      estoqueSegurancaService.calcular({ fator_seguranca: 1.5, lead_time_dias: 15 })
    ).rejects.toThrow();
  });

  it("calcular propaga o erro da edge", async () => {
    vi.mocked(invokeFn).mockRejectedValue(new Error("boom"));
    await expect(
      estoqueSegurancaService.calcular({ fator_seguranca: 1.5, lead_time_dias: 15 })
    ).rejects.toThrow("boom");
  });

  it("contarSemGiro usa count head e filtra giro nulo ou <= 0", async () => {
    const or = vi.fn().mockResolvedValue({ count: 20977, error: null });
    const select = vi.fn().mockReturnValue({ or });
    vi.mocked(supabase.from).mockReturnValue({ select } as never);
    expect(await estoqueSegurancaService.contarSemGiro()).toBe(20977);
    expect(supabase.from).toHaveBeenCalledWith("produtos");
    expect(select).toHaveBeenCalledWith("id", { count: "exact", head: true });
    expect(or).toHaveBeenCalledWith("giro_mensal.is.null,giro_mensal.lte.0");
  });

  it("contarSemGiro propaga erro do banco", async () => {
    const or = vi.fn().mockResolvedValue({ count: null, error: new Error("rls") });
    vi.mocked(supabase.from).mockReturnValue({ select: vi.fn().mockReturnValue({ or }) } as never);
    await expect(estoqueSegurancaService.contarSemGiro()).rejects.toThrow("rls");
  });

  it("schema de parâmetros respeita os limites da edge", () => {
    expect(
      ParametrosSegurancaSchema.safeParse({ fator_seguranca: 0.9, lead_time_dias: 1 }).success
    ).toBe(false);
    expect(
      ParametrosSegurancaSchema.safeParse({ fator_seguranca: 3.1, lead_time_dias: 1 }).success
    ).toBe(false);
    expect(
      ParametrosSegurancaSchema.safeParse({ fator_seguranca: 2, lead_time_dias: 366 }).success
    ).toBe(false);
    expect(
      ParametrosSegurancaSchema.safeParse({ fator_seguranca: 2, lead_time_dias: 1.5 }).success
    ).toBe(false);
    expect(
      ParametrosSegurancaSchema.safeParse({ fator_seguranca: "2", lead_time_dias: "0" }).success
    ).toBe(true);
  });
});
