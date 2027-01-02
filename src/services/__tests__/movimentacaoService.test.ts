import { describe, it, expect, vi, beforeEach } from "vitest";
import { movimentacaoService } from "../movimentacaoService";
import { supabase } from "@/integrations/supabase/client";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: vi.fn(), rpc: vi.fn() },
}));

vi.mock("@/utils/logger", () => ({
  logger: { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn() },
}));

function chain(overrides: Record<string, any> = {}) {
  const base: any = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    is: vi.fn().mockReturnThis(),
    gte: vi.fn().mockReturnThis(),
    lte: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    range: vi.fn(),
    ...overrides,
  };
  return base;
}

describe("movimentacaoService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("getAll pagina, normaliza campos aninhados e retorna total", async () => {
    const rows = [
      {
        id: "m1",
        tipo_evento: "armazenamento",
        produto_id: "p1",
        produtos: { nome: "Prod" },
        lote_id: "l1",
        lotes: { numero_lote: "L-1" },
        profiles: { nome: "Op" },
        quantidade: 5,
        localizacao: "A1",
        descricao: "ok",
        operador_id: "u1",
        created_at: "2026-01-01",
      },
    ];
    const mock = chain({
      range: vi.fn().mockResolvedValue({ data: rows, error: null, count: 42 }),
    });
    (supabase.from as any).mockReturnValue(mock);
    const out = await movimentacaoService.getAll({ page: 2, pageSize: 10 });
    // E314: o total e a lista saem sem o lote de prova (anti-join na propria consulta).
    expect(mock.eq).toHaveBeenCalledWith("prova.eh_teste", true);
    expect(mock.is).toHaveBeenCalledWith("prova", null);
    expect(out.total).toBe(42);
    expect(out.data[0]).toMatchObject({
      id: "m1",
      tipo: "armazenamento",
      produto_nome: "Prod",
      lote_numero: "L-1",
      operador_nome: "Op",
      quantidade: 5,
    });
    expect(mock.range).toHaveBeenCalledWith(10, 19);
  });

  it("getAll recorta por período quando dataInicio/dataFim são informadas", async () => {
    const mock = chain({
      range: vi.fn().mockResolvedValue({ data: [], error: null, count: 0 }),
    });
    (supabase.from as any).mockReturnValue(mock);
    await movimentacaoService.getAll({
      pageSize: 500,
      dataInicio: new Date("2026-10-24T00:00:00-03:00"),
      dataFim: new Date("2026-11-23T23:59:59-03:00"),
    });
    expect(mock.gte).toHaveBeenCalledWith("created_at", "2026-10-24T03:00:00.000Z");
    expect(mock.lte).toHaveBeenCalledWith("created_at", "2026-11-24T02:59:59.000Z");
    expect(mock.range).toHaveBeenCalledWith(0, 499);
  });

  it("getAll sem período não filtra por data", async () => {
    const mock = chain({
      range: vi.fn().mockResolvedValue({ data: [], error: null, count: 0 }),
    });
    (supabase.from as any).mockReturnValue(mock);
    await movimentacaoService.getAll();
    expect(mock.gte).not.toHaveBeenCalled();
    expect(mock.lte).not.toHaveBeenCalled();
  });

  it("getAll lança erro do banco", async () => {
    const mock = chain({
      range: vi.fn().mockResolvedValue({ data: null, error: new Error("db"), count: null }),
    });
    (supabase.from as any).mockReturnValue(mock);
    await expect(movimentacaoService.getAll()).rejects.toThrow("db");
  });

  it("registrar exige lote_id", async () => {
    await expect(
      movimentacaoService.registrar({
        tipo: "armazenamento",
        quantidade: 1,
        operador_id: "u1",
      } as any)
    ).rejects.toThrow(/lote/i);
  });

  it("registrar mapeia transferencia para armazenamento via RPC move_stock", async () => {
    (supabase.rpc as any).mockResolvedValue({ error: null });
    await movimentacaoService.registrar({
      tipo: "transferencia",
      lote_id: "l1",
      from_posicao_id: "a",
      to_posicao_id: "b",
      quantidade: 3,
      descricao: "mov",
      operador_id: "u1",
    } as any);
    expect(supabase.rpc).toHaveBeenCalledWith(
      "move_stock",
      expect.objectContaining({
        p_lote_id: "l1",
        p_from_posicao_id: "a",
        p_to_posicao_id: "b",
        p_quantidade: 3,
        p_tipo_evento: "armazenamento",
        p_operador_id: "u1",
      })
    );
  });

  it("registrar propaga erro da RPC", async () => {
    (supabase.rpc as any).mockResolvedValue({ error: new Error("rpc-fail") });
    await expect(
      movimentacaoService.registrar({
        tipo: "recebimento_nf",
        lote_id: "l1",
        quantidade: 1,
        descricao: "x",
        operador_id: "u1",
      } as any)
    ).rejects.toThrow("rpc-fail");
  });

  it("registrar sem lote delega a aritmetica do saldo para a RPC F707", async () => {
    (supabase.rpc as any).mockResolvedValue({ error: null });
    (supabase.from as any).mockImplementation(() => ({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          maybeSingle: vi.fn().mockResolvedValue({ data: { id: "pos-1" } }),
        }),
      }),
    }));

    await movimentacaoService.registrar({
      tipo: "armazenamento",
      produto_id: "p1",
      to_posicao_id: "pos-1",
      quantidade: 4,
      descricao: "entrada",
      operador_id: "u1",
    } as any);

    // O upsert que ficava aqui gravava `quantidade` em vez de somar: entrada de 4
    // numa posicao que tinha saldo zerava a diferenca. A soma agora e do banco.
    expect(supabase.rpc).toHaveBeenCalledWith(
      "registrar_movimentacao_produto",
      expect.objectContaining({
        p_produto_id: "p1",
        p_quantidade: 4,
        p_tipo: "armazenamento",
        p_posicao_destino: "pos-1",
        p_posicao_origem: null,
      })
    );
  });

  it("registrar sem lote usa a posicao de origem quando a saida informa localizacao", async () => {
    (supabase.rpc as any).mockResolvedValue({ error: null });
    (supabase.from as any).mockImplementation(() => ({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          maybeSingle: vi.fn().mockResolvedValue({ data: { id: "pos-9" } }),
        }),
      }),
    }));

    await movimentacaoService.registrar({
      tipo: "separacao",
      produto_id: "p1",
      localizacao: "A-01-01",
      quantidade: 2,
      descricao: "saida",
      operador_id: "u1",
    } as any);

    expect(supabase.rpc).toHaveBeenCalledWith(
      "registrar_movimentacao_produto",
      expect.objectContaining({ p_tipo: "separacao", p_posicao_destino: "pos-9", p_quantidade: 2 })
    );
  });

  function posicoes(porCodigo: Record<string, string>) {
    (supabase.from as any).mockImplementation(() => ({
      select: () => ({
        eq: (_coluna: string, codigo: string) => ({
          maybeSingle: async () => ({
            data: porCodigo[codigo] ? { id: porCodigo[codigo] } : null,
          }),
        }),
      }),
    }));
  }

  it.each(["armazenamento", "transferencia"])(
    "registrar sem lote debita a origem em %s com origem informada",
    async (tipo) => {
      (supabase.rpc as any).mockResolvedValue({ error: null });
      posicoes({ A: "pos-a", B: "pos-b" });

      await movimentacaoService.registrar({
        tipo,
        produto_id: "p1",
        localizacao_origem: "A",
        localizacao: "B",
        quantidade: 3,
        descricao: "mover",
        operador_id: "u1",
      } as any);

      expect(supabase.rpc).toHaveBeenCalledWith(
        "registrar_movimentacao_produto",
        expect.objectContaining({
          p_tipo: "transferencia",
          p_posicao_origem: "pos-a",
          p_posicao_destino: "pos-b",
        })
      );
    }
  );

  it("registrar recusa codigo de posicao inexistente sem chamar a RPC", async () => {
    posicoes({ B: "pos-b" });

    await expect(
      movimentacaoService.registrar({
        tipo: "armazenamento",
        produto_id: "p1",
        localizacao_origem: "ERRADA",
        localizacao: "B",
        quantidade: 3,
        descricao: "mover",
        operador_id: "u1",
      } as any)
    ).rejects.toThrow("ERRADA");
    expect(supabase.rpc).not.toHaveBeenCalled();
  });
});
