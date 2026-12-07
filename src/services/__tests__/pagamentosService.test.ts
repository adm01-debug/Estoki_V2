import { beforeEach, describe, expect, it, vi } from "vitest";
import { supabase } from "@/integrations/supabase/client";
import { LIMITE_PAGAMENTOS, limparBusca, pagamentosService } from "../pagamentosService";

vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: vi.fn() } }));
vi.mock("@/utils/logger", () => ({ logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn() } }));

function cadeia(resultado: { data: unknown; error: unknown }) {
  const base = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    or: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockResolvedValue(resultado),
  };
  vi.mocked(supabase.from).mockReturnValue(base as never);
  return base;
}

describe("pagamentosService.listar", () => {
  beforeEach(() => vi.clearAllMocks());

  it("lê a tabela pagamentos, mais recentes primeiro, com teto de 500", async () => {
    const q = cadeia({ data: [{ id: "1" }], error: null });
    const res = await pagamentosService.listar();
    expect(supabase.from).toHaveBeenCalledWith("pagamentos");
    expect(q.order).toHaveBeenCalledWith("created_at", { ascending: false });
    expect(q.limit).toHaveBeenCalledWith(LIMITE_PAGAMENTOS);
    expect(LIMITE_PAGAMENTOS).toBe(500);
    expect(q.eq).not.toHaveBeenCalled();
    expect(q.or).not.toHaveBeenCalled();
    expect(res).toEqual([{ id: "1" }]);
  });

  it("aplica status, método e origem no servidor", async () => {
    const q = cadeia({ data: [], error: null });
    await pagamentosService.listar({ status: "pago", metodo: "pix", origem: "nfe" });
    expect(q.eq).toHaveBeenCalledWith("status", "pago");
    expect(q.eq).toHaveBeenCalledWith("metodo", "pix");
    expect(q.eq).toHaveBeenCalledWith("origem", "nfe");
  });

  it("busca por pagador ou referência com o termo limpo", async () => {
    const q = cadeia({ data: [], error: null });
    await pagamentosService.listar({ busca: "  Ana, (x)%  " });
    expect(q.or).toHaveBeenCalledWith(
      "pagador_nome.ilike.%Ana x%,referencia_externa.ilike.%Ana x%"
    );
  });

  it("busca só com caracteres de sintaxe não gera filtro", async () => {
    const q = cadeia({ data: [], error: null });
    await pagamentosService.listar({ busca: " ,() " });
    expect(q.or).not.toHaveBeenCalled();
  });

  it("devolve lista vazia quando data é null", async () => {
    cadeia({ data: null, error: null });
    await expect(pagamentosService.listar()).resolves.toEqual([]);
  });

  it("propaga o erro do banco", async () => {
    cadeia({ data: null, error: new Error("boom") });
    await expect(pagamentosService.listar()).rejects.toThrow("boom");
  });
});

describe("limparBusca", () => {
  it("remove curingas e sintaxe do PostgREST e colapsa espaços", () => {
    expect(limparBusca("a%b,c(d)*e\\f   g")).toBe("a b c d e f g");
  });
});
