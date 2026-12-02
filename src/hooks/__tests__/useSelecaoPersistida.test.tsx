import { renderHook, act } from "@testing-library/react";
import { beforeEach, describe, it, expect } from "vitest";
import { useSelecaoPersistida } from "../useSelecaoPersistida";

const CHAVE = "selecao:/triagem";

beforeEach(() => {
  window.sessionStorage.clear();
});

/** U-144: voltar do detalhe não pode zerar a seleção em massa da lista. */
describe("useSelecaoPersistida", () => {
  it("começa vazia e grava na sessão", () => {
    const { result } = renderHook(() => useSelecaoPersistida(CHAVE));
    expect(result.current[0]).toEqual([]);

    act(() => result.current[1](["a", "b"]));

    expect(result.current[0]).toEqual(["a", "b"]);
    expect(window.sessionStorage.getItem(CHAVE)).toBe(JSON.stringify(["a", "b"]));
  });

  it("restaura a seleção gravada ao montar de novo", () => {
    window.sessionStorage.setItem(CHAVE, JSON.stringify(["x"]));
    const { result } = renderHook(() => useSelecaoPersistida(CHAVE));
    expect(result.current[0]).toEqual(["x"]);
  });

  it("aceita atualização por função e limpa a chave quando esvazia", () => {
    const { result } = renderHook(() => useSelecaoPersistida(CHAVE));
    act(() => result.current[1](["a"]));
    act(() => result.current[1]((anterior) => [...anterior, "b"]));
    expect(result.current[0]).toEqual(["a", "b"]);

    act(() => result.current[1]([]));
    expect(window.sessionStorage.getItem(CHAVE)).toBeNull();
  });

  it("ignora conteúdo inválido na sessão", () => {
    window.sessionStorage.setItem(CHAVE, "{não é json}");
    const { result } = renderHook(() => useSelecaoPersistida(CHAVE));
    expect(result.current[0]).toEqual([]);
  });
});
