import { describe, it, expect, beforeEach, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { apagarRascunho, chaveRascunho, lerRascunho, useDraft } from "../useDraft";

describe("useDraft (U-128)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.useRealTimers();
  });

  it("grava o rascunho depois do debounce e le de volta", async () => {
    vi.useFakeTimers();
    renderHook(() =>
      useDraft("triagem:abc", { observacoes: "faltou etiqueta" }, { debounceMs: 10 })
    );

    await act(async () => {
      vi.advanceTimersByTime(20);
    });

    const salvo = lerRascunho<{ observacoes: string }>("triagem:abc");
    expect(salvo?.dados.observacoes).toBe("faltou etiqueta");
    expect(salvo?.versao).toBe(1);
  });

  it("nao grava antes do debounce", async () => {
    vi.useFakeTimers();
    renderHook(() => useDraft("triagem:lento", { x: 1 }, { debounceMs: 500 }));

    await act(async () => {
      vi.advanceTimersByTime(100);
    });

    expect(window.localStorage.getItem(chaveRascunho("triagem:lento"))).toBeNull();
  });

  it("expoe o rascunho anterior sem aplica-lo e descarta quando pedido", async () => {
    window.localStorage.setItem(
      chaveRascunho("conferencia:xyz"),
      JSON.stringify({
        dados: { quantidadeConferida: 7 },
        salvoEm: "2026-12-02T10:00:00Z",
        versao: 1,
      })
    );

    const { result } = renderHook(() =>
      useDraft("conferencia:xyz", { quantidadeConferida: 0 }, { debounceMs: 10_000 })
    );

    expect(result.current.temRascunho).toBe(true);
    expect(result.current.rascunhoSalvo?.dados).toEqual({ quantidadeConferida: 7 });

    await act(async () => {
      result.current.descartar();
    });

    expect(result.current.temRascunho).toBe(false);
    expect(lerRascunho("conferencia:xyz")).toBeNull();
  });

  it("ignora rascunho de versao diferente", () => {
    window.localStorage.setItem(
      chaveRascunho("triagem:velha"),
      JSON.stringify({ dados: { a: 1 }, salvoEm: "2026-12-02T10:00:00Z", versao: 1 })
    );
    expect(lerRascunho("triagem:velha", 2)).toBeNull();
  });

  it("nao grava nada quando a chave e nula (rota sem id)", async () => {
    vi.useFakeTimers();
    renderHook(() => useDraft(null, { a: 1 }, { debounceMs: 10 }));

    await act(async () => {
      vi.advanceTimersByTime(50);
    });

    expect(window.localStorage.length).toBe(0);
  });

  it("apagarRascunho nao lança quando a chave nao existe", () => {
    expect(() => apagarRascunho("inexistente")).not.toThrow();
  });
});
