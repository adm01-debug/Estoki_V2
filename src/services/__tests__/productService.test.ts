import { describe, it, expect, vi, beforeEach } from "vitest";

const mockRange = vi.fn();
const mockEq = vi.fn();
const mockOr = vi.fn();
const mockOrder = vi.fn();
const mockSelect = vi.fn();
const mockFrom = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: (...args: unknown[]) => mockFrom(...args) },
}));

import { productService } from "@/services/productService";

const montarCadeia = (resultado: Record<string, unknown> = { data: [], count: 0, error: null }) => {
  const cadeia: any = {
    select: mockSelect,
    order: mockOrder,
    eq: mockEq,
    or: mockOr,
    range: mockRange,
  };
  mockFrom.mockReturnValue(cadeia);
  mockSelect.mockReturnValue(cadeia);
  mockOrder.mockReturnValue(cadeia);
  mockEq.mockReturnValue(cadeia);
  mockOr.mockReturnValue(cadeia);
  mockRange.mockResolvedValue(resultado);
  return cadeia;
};

describe("productService.getAll", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("filtra a busca e a curva no banco e pagina com range", async () => {
    montarCadeia({ data: [], count: 120, error: null });

    const resultado = await productService.getAll({
      page: 2,
      pageSize: 50,
      search: "mochila",
      curva: "A",
    });

    expect(mockSelect).toHaveBeenCalledWith("*", { count: "exact" });
    expect(mockOr).toHaveBeenCalledWith("nome.ilike.%mochila%,sku.ilike.%mochila%");
    expect(mockEq).toHaveBeenCalledWith("curva_abc", "A");
    expect(mockRange).toHaveBeenCalledWith(50, 99);
    expect(resultado.total).toBe(120);
  });

  it("nao envia filtros quando a busca e a curva estao vazias", async () => {
    montarCadeia();

    await productService.getAll({ curva: "todos" });

    expect(mockOr).not.toHaveBeenCalled();
    expect(mockEq).toHaveBeenCalledTimes(1);
    expect(mockEq).toHaveBeenCalledWith("ativo", true);
    expect(mockRange).toHaveBeenCalledWith(0, 99);
  });

  it("nao filtra por ativo quando o catalogo pede os inativos", async () => {
    montarCadeia();

    await productService.getAll({ incluirInativos: true });

    expect(mockEq).not.toHaveBeenCalled();
  });

  it("remove caracteres que quebram a sintaxe do or do PostgREST", async () => {
    montarCadeia();

    await productService.getAll({ search: "café, (500ml)" });

    expect(mockOr).toHaveBeenCalledWith("nome.ilike.%café 500ml%,sku.ilike.%café 500ml%");
  });
});

describe("productService.contarPorCurva", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("conta o total e cada curva no banco", async () => {
    const contagens: Record<string, number> = { total: 16, A: 6, B: 5, C: 5 };
    mockFrom.mockImplementation(() => {
      const estado = { curva: "total" };
      const cadeia: any = {
        select: () => cadeia,
        eq: (coluna: string, valor: string) => {
          // A curva so conta produto ativo: o filtro por ativo vem antes do filtro de curva.
          if (coluna === "ativo") return cadeia;
          expect(coluna).toBe("curva_abc");
          expect(["A", "B", "C"]).toContain(valor);
          estado.curva = valor;
          return cadeia;
        },
        then: (res: any) => res({ count: contagens[estado.curva], error: null }),
      };
      return cadeia;
    });

    const resultado = await productService.contarPorCurva();

    expect(resultado).toEqual({ total: 16, A: 6, B: 5, C: 5 });
  });

  it("propaga erro de contagem", async () => {
    mockFrom.mockImplementation(() => {
      const cadeia: any = {
        select: () => cadeia,
        eq: () => cadeia,
        then: (res: any) => res({ count: null, error: { message: "rls" } }),
      };
      return cadeia;
    });

    await expect(productService.contarPorCurva()).rejects.toMatchObject({ message: "rls" });
  });
});

const mockUpdate = vi.fn();
const mockUpdateEq = vi.fn();
const mockUpdateSelect = vi.fn();

describe("productService.definirAtivo", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const cadeia: any = { update: mockUpdate };
    mockUpdate.mockReturnValue(cadeia);
    cadeia.eq = mockUpdateEq;
    mockUpdateEq.mockReturnValue(cadeia);
    cadeia.select = mockUpdateSelect;
    mockFrom.mockReturnValue(cadeia);
  });

  it("inativa com UPDATE, nunca com DELETE fisico", async () => {
    mockUpdateSelect.mockResolvedValue({ data: [{ id: "p1" }], error: null });

    await productService.inativar("p1");

    expect(mockUpdate).toHaveBeenCalledWith({ ativo: false });
    expect(mockUpdateEq).toHaveBeenCalledWith("id", "p1");
    expect(mockFrom).toHaveBeenCalledWith("produtos");
  });

  it("reativa o produto", async () => {
    mockUpdateSelect.mockResolvedValue({ data: [{ id: "p1" }], error: null });

    await productService.reativar("p1");

    expect(mockUpdate).toHaveBeenCalledWith({ ativo: true });
  });

  it("falha quando a RLS bloqueia e nenhuma linha e afetada", async () => {
    mockUpdateSelect.mockResolvedValue({ data: [], error: null });

    await expect(productService.inativar("p1")).rejects.toThrow(/inativar o produto/);
  });
});
