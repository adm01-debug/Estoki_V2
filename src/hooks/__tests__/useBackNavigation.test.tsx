import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { ReactNode } from "react";

const navegar = vi.fn();

vi.mock("react-router-dom", async (importOriginal) => {
  const original = await importOriginal<typeof import("react-router-dom")>();
  return { ...original, useNavigate: () => navegar };
});

const vibrate = vi.fn();

import { useBackNavigation, temHistoricoNoApp } from "@/hooks/useBackNavigation";

function envolver(rota: string) {
  return ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[rota]}>{children}</MemoryRouter>
  );
}

/** O react-router grava `idx` em `window.history.state`; o hook le dali. */
function definirHistorico(estado: unknown) {
  window.history.replaceState(estado, "");
}

describe("useBackNavigation", () => {
  beforeEach(() => {
    navegar.mockClear();
    vibrate.mockClear();
    Object.defineProperty(window.navigator, "vibrate", {
      value: vibrate,
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    definirHistorico(null);
  });

  it("sem history.state (aba aberta direto na URL) sobe para o pai da rota", () => {
    definirHistorico(null);
    const { result } = renderHook(() => useBackNavigation(), {
      wrapper: envolver("/triagem/8f2c1d"),
    });

    expect(temHistoricoNoApp()).toBe(false);
    expect(result.current.temHistorico).toBe(false);
    expect(result.current.destino.caminho).toBe("/triagem");

    result.current.voltar();
    expect(navegar).toHaveBeenCalledWith("/triagem", { replace: true });
  });

  it("com idx=0 (primeira entrada da sessao) nao chama navigate(-1)", () => {
    definirHistorico({ idx: 0 });
    const { result } = renderHook(() => useBackNavigation(), {
      wrapper: envolver("/recebimento/conferencia/abc"),
    });

    expect(result.current.temHistorico).toBe(false);
    result.current.voltar();

    // Pai declarado: subir um segmento daria /recebimento/conferencia, que nao e rota.
    expect(navegar).toHaveBeenCalledWith("/recebimento", { replace: true });
    expect(navegar).not.toHaveBeenCalledWith(-1);
  });

  it("com idx=3 volta pelo historico, sem recalcular pai", () => {
    definirHistorico({ idx: 3 });
    const { result } = renderHook(() => useBackNavigation(), {
      wrapper: envolver("/recebimento/conferencia/abc"),
    });

    expect(result.current.temHistorico).toBe(true);
    result.current.voltar();

    expect(navegar).toHaveBeenCalledWith(-1);
    expect(navegar).toHaveBeenCalledTimes(1);
  });

  it("rota de topo sem historico cai no fallback informado", () => {
    definirHistorico({ idx: 0 });
    const { result } = renderHook(() => useBackNavigation({ fallbackPath: "/estoque" }), {
      wrapper: envolver("/picking"),
    });

    expect(result.current.destino.caminho).toBe("/estoque");
    result.current.voltar();
    expect(navegar).toHaveBeenCalledWith("/estoque", { replace: true });
  });

  it("vibra no padrao de Voltar ([5, 10, 5]), nao no toque de avanco", () => {
    definirHistorico({ idx: 2 });
    const { result } = renderHook(() => useBackNavigation(), { wrapper: envolver("/estoque") });

    result.current.voltar();
    expect(vibrate).toHaveBeenCalledWith([5, 10, 5]);
  });

  it("replace=false empilha em vez de trocar a entrada atual", () => {
    definirHistorico(null);
    const { result } = renderHook(() => useBackNavigation({ replace: false }), {
      wrapper: envolver("/clientes/42"),
    });

    result.current.voltar();
    expect(navegar).toHaveBeenCalledWith("/clientes", { replace: false });
  });
});
