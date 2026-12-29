// UPDATE barrado pela RLS afeta 0 linhas e volta SEM erro no PostgREST. Antes deste
// fix, `atualizarStatus` e `gerarCredito` reescreviam o estado local e disparavam
// "Status atualizado" / "Credito gerado" nesse caso: a tela dizia que gravou e o
// banco nao tinha nada. Estes testes fixam o comportamento nos dois caminhos.
import { renderHook, act } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { updateChain, toastMock, linhasAfetadas } = vi.hoisted(() => ({
  updateChain: vi.fn(),
  toastMock: vi.fn(),
  linhasAfetadas: { valor: [] as { id: string }[] },
}));

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: toastMock }) }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getUser: () => Promise.resolve({ data: { user: { id: "u-1" } } }) },
    from: () => ({
      // fetchRegistros roda no mount; devolve lista vazia para nao poluir o teste.
      // fetchRegistros pagina (order -> order -> range): sem `range` o mock estourava e a
      // lista ficava vazia por erro engolido, nao por lista vazia.
      select: () => ({
        order: () => ({
          order: () => ({ range: () => Promise.resolve({ data: [], error: null }) }),
        }),
      }),
      update: updateChain.mockImplementation(() => ({
        eq: () => ({
          select: () => Promise.resolve({ data: linhasAfetadas.valor, error: null }),
        }),
      })),
    }),
  },
}));

const { useTrocasDevolucoes } = await import("@/hooks/useTrocasDevolucoes");

const ultimoToast = () => toastMock.mock.calls.at(-1)?.[0] ?? {};

describe("useTrocasDevolucoes — sucesso falso em UPDATE de 0 linhas", () => {
  beforeEach(() => {
    toastMock.mockClear();
    updateChain.mockClear();
    linhasAfetadas.valor = [];
  });

  it("atualizarStatus devolve false e avisa quando a RLS barra (0 linhas)", async () => {
    linhasAfetadas.valor = [];
    const { result } = renderHook(() => useTrocasDevolucoes());

    let retorno: boolean | undefined;
    await act(async () => {
      retorno = await result.current.atualizarStatus("t-1", "aprovado");
    });

    expect(retorno).toBe(false);
    expect(ultimoToast().variant).toBe("destructive");
    expect(ultimoToast().title).toContain("Erro");
  });

  it("atualizarStatus devolve true e confirma quando a linha e gravada", async () => {
    linhasAfetadas.valor = [{ id: "t-1" }];
    const { result } = renderHook(() => useTrocasDevolucoes());

    let retorno: boolean | undefined;
    await act(async () => {
      retorno = await result.current.atualizarStatus("t-1", "aprovado");
    });

    expect(retorno).toBe(true);
    expect(ultimoToast().variant).toBeUndefined();
    expect(ultimoToast().title).toBe("Status atualizado");
  });

  it("atualizarStatus grava analisado_por quando o status sai de aberto", async () => {
    linhasAfetadas.valor = [{ id: "t-1" }];
    const { result } = renderHook(() => useTrocasDevolucoes());

    await act(async () => {
      await result.current.atualizarStatus("t-1", "em_analise");
    });

    const payload = updateChain.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(payload.analisado_por).toBe("u-1");
  });

  it("gerarCredito devolve false quando a RLS barra (0 linhas)", async () => {
    linhasAfetadas.valor = [];
    const { result } = renderHook(() => useTrocasDevolucoes());

    let retorno: boolean | undefined;
    await act(async () => {
      retorno = await result.current.gerarCredito("t-1", 100);
    });

    expect(retorno).toBe(false);
    expect(ultimoToast().variant).toBe("destructive");
  });
});
