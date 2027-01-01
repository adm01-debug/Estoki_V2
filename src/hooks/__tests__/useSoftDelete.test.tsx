import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { vi, describe, it, expect, beforeEach } from "vitest";
import { useSoftDelete } from "../useSoftDelete";

const banco = vi.hoisted(() => ({
  /** Linhas que o `.select("id")` devolve: vazio simula RLS barrando (0 linhas, sem erro). */
  afetadas: [] as Array<{ id: string }>,
  filtro: null as { coluna: string; valor: unknown } | null,
}));

vi.mock("@/integrations/supabase/client", () => {
  const from = () => {
    const builder: Record<string, unknown> = {};
    builder.update = () => builder;
    builder.eq = (coluna: string, valor: unknown) => {
      banco.filtro = { coluna, valor };
      return builder;
    };
    builder.select = () => Promise.resolve({ data: banco.afetadas, error: null });
    return builder;
  };
  return { supabase: { from: vi.fn(from) } };
});

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));

function renderSoftDelete(onError?: (e: Error) => void) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(() => useSoftDelete({ table: "produtos", queryKey: ["produtos"], onError }), {
    wrapper,
  });
}

describe("useSoftDelete ? a tela n?o mente quando o banco recusa (E415)", () => {
  beforeEach(() => {
    banco.afetadas = [];
    banco.filtro = null;
    toast.success.mockReset();
    toast.error.mockReset();
  });

  it("avisa sucesso quando o banco arquivou a linha", async () => {
    banco.afetadas = [{ id: "reg-1" }];
    const { result } = renderSoftDelete();

    result.current.softDelete("reg-1");

    await waitFor(() => expect(toast.success).toHaveBeenCalledWith("Registro removido!"));
    expect(banco.filtro).toEqual({ coluna: "id", valor: "reg-1" });
  });

  it("mostra erro, e n?o 'removido', quando o UPDATE afeta 0 linhas (RLS)", async () => {
    const onError = vi.fn();
    const { result } = renderSoftDelete(onError);

    result.current.softDelete("reg-2");

    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(toast.success).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalled();
    expect(String((onError.mock.calls[0][0] as Error).message)).toContain("remover o registro");
  });

  it("mesma checagem ao restaurar", async () => {
    const { result } = renderSoftDelete();

    result.current.restore("reg-3");

    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(toast.success).not.toHaveBeenCalled();
  });
});
