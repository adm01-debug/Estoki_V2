import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useNotificacaoPushAtiva } from "../useNotificacaoPushAtiva";

const mockMaybeSingle = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: mockMaybeSingle }) }) }),
  },
}));

describe("useNotificacaoPushAtiva", () => {
  beforeEach(() => {
    mockMaybeSingle.mockReset();
    window.localStorage.clear();
  });

  it("assume ativo quando ainda nao ha preferencia gravada", async () => {
    mockMaybeSingle.mockResolvedValue({ data: null, error: null });
    const { result } = renderHook(() => useNotificacaoPushAtiva());
    await waitFor(() => expect(mockMaybeSingle).toHaveBeenCalled());
    expect(result.current).toBe(true);
  });

  it("desliga quando o operador desmarcou o switch", async () => {
    mockMaybeSingle.mockResolvedValue({
      data: { value: { alertas: { notificacaoPush: false } } },
      error: null,
    });
    const { result } = renderHook(() => useNotificacaoPushAtiva());
    await waitFor(() => expect(result.current).toBe(false));
  });

  it("acompanha o aviso de configuracao alterada sem recarregar a pagina", async () => {
    mockMaybeSingle.mockResolvedValue({ data: null, error: null });
    const { result } = renderHook(() => useNotificacaoPushAtiva());
    await waitFor(() => expect(result.current).toBe(true));

    act(() => {
      window.localStorage.setItem(
        "app-configuracoes",
        JSON.stringify({ operador: { alertas: { notificacaoPush: false } } })
      );
      window.dispatchEvent(new Event("configuracoes:alteradas"));
    });

    expect(result.current).toBe(false);
  });

  it("mantem o valor do cache quando o banco falha", async () => {
    window.localStorage.setItem(
      "app-configuracoes",
      JSON.stringify({ operador: { alertas: { notificacaoPush: false } } })
    );
    mockMaybeSingle.mockResolvedValue({ data: null, error: { message: "sem permissao" } });
    const { result } = renderHook(() => useNotificacaoPushAtiva());
    await waitFor(() => expect(mockMaybeSingle).toHaveBeenCalled());
    expect(result.current).toBe(false);
  });
});
