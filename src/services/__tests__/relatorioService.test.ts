import { describe, it, expect, vi, beforeEach } from "vitest";
import { relatorioService } from "../relatorioService";
import { supabase } from "@/integrations/supabase/client";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: vi.fn() },
}));

function query(count: number | null) {
  const resultado = { count, error: null };
  const base: any = {};
  base.select = vi.fn().mockReturnValue(base);
  base.eq = vi.fn().mockResolvedValue(resultado);
  base.then = (res: any, rej: any) => Promise.resolve(resultado).then(res, rej);
  return base;
}

describe("relatorioService.getOcupacaoEstoque", () => {
  beforeEach(() => vi.clearAllMocks());

  it("conta no banco (count + head) em vez de baixar as linhas", async () => {
    const total = query(10);
    const ocupadas = query(4);
    (supabase.from as any).mockReturnValueOnce(total).mockReturnValueOnce(ocupadas);

    const out = await relatorioService.getOcupacaoEstoque();

    expect(out).toEqual({ total: 10, ocupados: 4, livres: 6, percentual: 40 });
    expect(total.select).toHaveBeenCalledWith("*", { count: "planned", head: true });
  });
});
