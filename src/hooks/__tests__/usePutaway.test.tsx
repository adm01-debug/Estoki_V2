import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

const rpc = vi.fn();
const from = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc: (...a: unknown[]) => rpc(...a), from: (...a: unknown[]) => from(...a) },
}));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "operador-1" } }) }));
vi.mock("@/contexts/TenantContext", () => ({ useFilialAtual: () => null }));

import { usePutaway } from "@/hooks/usePutaway";

function montar() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

describe("usePutaway — conclusao de armazenagem", () => {
  beforeEach(() => {
    rpc.mockReset();
    rpc.mockResolvedValue({ data: [], error: null });
    from.mockReset();
    // A listagem de tarefas devolve vazio: o teste olha so a escrita.
    from.mockReturnValue({
      select: () => ({
        eq: () => ({
          order: () => ({ limit: () => Promise.resolve({ data: [], error: null }) }),
        }),
      }),
    });
  });

  it("conclui via RPC transacional e nao escreve estoque solto", async () => {
    rpc.mockResolvedValue({ data: "tarefa-1", error: null });
    const { result } = renderHook(() => usePutaway(), { wrapper: montar() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    result.current.finishTask("tarefa-1", 7);

    await waitFor(() =>
      expect(rpc).toHaveBeenCalledWith("concluir_tarefa_armazenagem", {
        p_tarefa_id: "tarefa-1",
        p_quantidade: 7,
      })
    );
    // Nenhum UPDATE/INSERT/DELETE em tarefas, estoque_posicao ou rastreamento_historico.
    expect(from).not.toHaveBeenCalledWith("estoque_posicao");
    expect(from).not.toHaveBeenCalledWith("rastreamento_historico");
    expect(from.mock.calls.every(([t]) => t === "tarefas")).toBe(true);
  });

  it("erro da RPC nao invalida a lista de tarefas", async () => {
    rpc.mockResolvedValue({ data: null, error: new Error("Estoque insuficiente na origem") });
    const { result } = renderHook(() => usePutaway(), { wrapper: montar() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    result.current.finishTask("tarefa-2", 3);

    await waitFor(() => expect(rpc).toHaveBeenCalled());
    expect(from.mock.calls.filter(([t]) => t === "estoque_posicao")).toHaveLength(0);
  });
});
