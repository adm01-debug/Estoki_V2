import { describe, it, expect, vi } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { useAcoesLote } from "../useAcoesLote";

const wrapper = ({ children }: { children: React.ReactNode }) =>
  React.createElement(
    QueryClientProvider,
    {
      client: new QueryClient({
        defaultOptions: { mutations: { retry: false }, queries: { retry: false } },
      }),
    },
    children
  );

describe("useAcoesLote — separar e etiquetar", () => {
  it("executa a acao em cada item da selecao", async () => {
    const executar = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useAcoesLote({ executar }), { wrapper });
    act(() => result.current.setSelecionadas(["t1", "t2"]));
    await act(async () => {
      await result.current.executar("separar");
    });
    expect(executar).toHaveBeenCalledTimes(2);
    expect(executar).toHaveBeenCalledWith("t1", "separar");
    expect(executar).toHaveBeenCalledWith("t2", "separar");
  });

  it("segue com as restantes quando uma falha e conta as falhas", async () => {
    const executar = vi
      .fn()
      .mockRejectedValueOnce(new Error("sem permissao"))
      .mockResolvedValue(undefined);
    const { result } = renderHook(() => useAcoesLote({ executar }), { wrapper });
    act(() => result.current.setSelecionadas(["t1", "t2"]));
    await act(async () => {
      await result.current.executar("separar");
    });
    expect(executar).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(result.current.resumo.falhas).toBe(1));
    await waitFor(() => expect(result.current.resumo.sucesso).toBe(1));
  });

  it("so oferece separar e etiquetar (nunca excluir ou cancelar)", () => {
    const { result } = renderHook(() => useAcoesLote({ executar: vi.fn() }), { wrapper });
    expect(result.current.acoes.map((a) => a.id)).toEqual(["separar", "etiquetar"]);
  });

  it("nao executa nada com a selecao vazia", async () => {
    const executar = vi.fn();
    const { result } = renderHook(() => useAcoesLote({ executar }), { wrapper });
    await act(async () => {
      await result.current.executar("separar");
    });
    expect(executar).not.toHaveBeenCalled();
  });
});
