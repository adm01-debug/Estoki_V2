import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";

const getAll = vi.fn();

vi.mock("@/services/movimentacaoService", () => ({
  movimentacaoService: { getAll: (...a: unknown[]) => getAll(...a) },
}));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { channel: vi.fn() } }));

import { useMovimentacoes } from "../useMovimentacoes";

describe("useMovimentacoes concorrência", () => {
  beforeEach(() => getAll.mockReset());

  it("descarta a resposta da requisição mais antiga quando uma nova chega depois", async () => {
    let resolverAntiga: (v: unknown) => void = () => {};
    const antiga = new Promise((r) => {
      resolverAntiga = r;
    });
    const nova = Promise.resolve({ data: [{ id: "nova" }], count: 1 });

    getAll.mockReturnValueOnce(antiga).mockReturnValueOnce(nova);

    const { result } = renderHook(() => useMovimentacoes());

    await waitFor(() => expect(getAll).toHaveBeenCalledTimes(1));
    await result.current.refetch(2);
    await waitFor(() => expect(result.current.movimentacoes).toEqual([{ id: "nova" }]));

    resolverAntiga({ data: [{ id: "antiga" }], count: 1 });
    await new Promise((r) => setTimeout(r, 0));

    expect(result.current.movimentacoes).toEqual([{ id: "nova" }]);
  });
});
