import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  useEntradasEventos,
  useReenfileirar,
  useReenviarJanela,
  useReprocessarEntrada,
  useResumoEventos,
  useSaidasEventos,
} from "@/hooks/useMalhaEventos";

const { invokeFn } = vi.hoisted(() => ({ invokeFn: vi.fn() }));

vi.mock("@/lib/edge/invoke", () => ({
  invokeFn,
  mensagemParaUsuario: (e: unknown) => String(e),
}));

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider
    client={
      new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
      })
    }
  >
    {children}
  </QueryClientProvider>
);

describe("useMalhaEventos", () => {
  beforeEach(() => invokeFn.mockReset());

  it("lê o resumo pela edge eventos-painel", async () => {
    const resumo = {
      saude: [{ destino: "finance.tarefas", ativo: true }],
      destinos: [],
      falhas_publicacao: [],
      erros_entrada: [],
      entradas: { total: 3, pendentes: 1 },
    };
    invokeFn.mockResolvedValue({ success: true, data: resumo });

    const { result } = renderHook(() => useResumoEventos(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(invokeFn).toHaveBeenCalledWith("eventos-painel", { action: "resumo" });
    expect(result.current.data?.entradas.pendentes).toBe(1);
  });

  it("manda o filtro de status junto da ação saidas", async () => {
    invokeFn.mockResolvedValue({ success: true, data: { itens: [] } });

    const { result } = renderHook(() => useSaidasEventos({ status: "morto" }), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(invokeFn).toHaveBeenCalledWith("eventos-painel", {
      action: "saidas",
      status: "morto",
    });
  });

  it("só pede pendentes quando o filtro está ligado", async () => {
    invokeFn.mockResolvedValue({ success: true, data: { itens: [] } });

    const { result } = renderHook(() => useEntradasEventos(false), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(invokeFn).toHaveBeenCalledWith("eventos-painel", { action: "entradas" });

    invokeFn.mockClear();
    const ligado = renderHook(() => useEntradasEventos(true), { wrapper });
    await waitFor(() => expect(ligado.result.current.isSuccess).toBe(true));
    expect(invokeFn).toHaveBeenCalledWith("eventos-painel", {
      action: "entradas",
      pendentes: true,
    });
  });

  it("reenfileira uma entrega e devolve quantas voltaram", async () => {
    invokeFn.mockResolvedValue({ success: true, data: { afetados: 2 } });

    const { result } = renderHook(() => useReenfileirar(), { wrapper });
    const afetados = await result.current.mutateAsync({
      evento_id: "11111111-1111-1111-1111-111111111111",
      destino: "finance.tarefas",
    });

    expect(afetados).toBe(2);
    expect(invokeFn).toHaveBeenCalledWith("eventos-painel", {
      action: "reenfileirar",
      evento_id: "11111111-1111-1111-1111-111111111111",
      destino: "finance.tarefas",
    });
  });

  it("reprocessa uma entrada e devolve o que o banco respondeu", async () => {
    invokeFn.mockResolvedValue({ success: true, data: { liberado: true, processado: false } });

    const { result } = renderHook(() => useReprocessarEntrada(), { wrapper });
    const r = await result.current.mutateAsync("22222222-2222-2222-2222-222222222222");

    expect(r).toEqual({ liberado: true, processado: false });
    expect(invokeFn).toHaveBeenCalledWith("eventos-painel", {
      action: "reprocessar_entrada",
      evento_id: "22222222-2222-2222-2222-222222222222",
    });
  });

  it("manda destino e janela em ISO para a edge", async () => {
    invokeFn.mockResolvedValue({ success: true, data: { afetados: 7 } });

    const { result } = renderHook(() => useReenviarJanela(), { wrapper });
    const afetados = await result.current.mutateAsync({
      destino: "finance.tarefas",
      de: "2026-12-01T00:00:00.000Z",
      ate: "2026-12-02T00:00:00.000Z",
    });

    expect(afetados).toBe(7);
    expect(invokeFn).toHaveBeenCalledWith("eventos-painel", {
      action: "reenviar_janela",
      destino: "finance.tarefas",
      de: "2026-12-01T00:00:00.000Z",
      ate: "2026-12-02T00:00:00.000Z",
    });
  });
});
