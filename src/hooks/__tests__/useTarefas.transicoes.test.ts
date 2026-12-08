import { renderHook, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

const estado = vi.hoisted(() => ({
  registros: [] as { metodo: string; args: unknown[] }[],
  respostas: [] as { data: unknown; error: unknown }[],
}));

vi.mock("@/integrations/supabase/client", () => {
  const responder = () => {
    const proxima = estado.respostas.shift();
    return Promise.resolve(proxima ?? { data: [], error: null });
  };
  const encadeado = (): any =>
    new Proxy({} as any, {
      get(_alvo, prop) {
        if (prop === "then") {
          return (onFulfilled: (r: unknown) => unknown) => responder().then(onFulfilled);
        }
        return (...args: unknown[]) => {
          estado.registros.push({ metodo: String(prop), args });
          return encadeado();
        };
      },
    });
  return { supabase: { from: () => encadeado() } };
});

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/contexts/TenantContext", () => ({ useFilialAtual: () => null }));

import { useTarefas } from "../useTarefas";

function montar() {
  const cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: ReactNode }) =>
    QueryClientProvider({ client: cliente, children });
}

describe("useTarefas - transicoes da maquina de estados (V12)", () => {
  beforeEach(() => {
    estado.registros.length = 0;
    estado.respostas.length = 0;
  });

  it("recusa concluir tarefa pendente sem gravar", async () => {
    const { result } = renderHook(() => useTarefas(), { wrapper: montar() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    estado.registros.length = 0;
    estado.respostas = [{ data: { status: "pendente" }, error: null }];

    await act(async () => {
      await expect(result.current.completarTarefa.mutateAsync("t1")).rejects.toThrow(
        /pendente.*concluida/
      );
    });

    expect(estado.registros.some((r) => r.metodo === "update")).toBe(false);
  });

  it("permite iniciar tarefa pendente direto", async () => {
    const { result } = renderHook(() => useTarefas(), { wrapper: montar() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    estado.registros.length = 0;
    estado.respostas = [
      { data: { status: "pendente" }, error: null },
      { data: { id: "t1", status: "em_andamento" }, error: null },
    ];

    await act(async () => {
      await result.current.iniciarTarefa.mutateAsync("t1");
    });

    const update = estado.registros.find((r) => r.metodo === "update");
    expect(update?.args[0]).toMatchObject({ status: "em_andamento" });
  });

  it("recusa iniciar tarefa cancelada", async () => {
    const { result } = renderHook(() => useTarefas(), { wrapper: montar() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    estado.registros.length = 0;
    estado.respostas = [{ data: { status: "cancelada" }, error: null }];

    await act(async () => {
      await expect(result.current.iniciarTarefa.mutateAsync("t1")).rejects.toThrow(/cancelada/);
    });

    expect(estado.registros.some((r) => r.metodo === "update")).toBe(false);
  });
});
