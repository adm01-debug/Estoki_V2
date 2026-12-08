import { renderHook, waitFor, act } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const estado = vi.hoisted(() => ({
  registros: [] as { tabela: string; metodo: string; args: unknown[] }[],
  resposta: { data: null as unknown, error: null as unknown },
}));

const toast = vi.hoisted(() => vi.fn());

vi.mock("@/integrations/supabase/client", () => {
  const chain: any = new Proxy({} as any, {
    get(_alvo, prop) {
      if (prop === "then") {
        return (onFulfilled: (r: unknown) => unknown) =>
          Promise.resolve(estado.resposta).then(onFulfilled);
      }
      return (...args: unknown[]) => {
        estado.registros.push({
          tabela: (chain.__tabela as string) ?? "",
          metodo: String(prop),
          args,
        });
        return chain;
      };
    },
  });
  return {
    supabase: {
      from: (tabela: string) => {
        estado.registros.push({ tabela, metodo: "from", args: [] });
        const novo: any = new Proxy({} as any, {
          get(_alvo, prop) {
            if (prop === "then") {
              return (onFulfilled: (r: unknown) => unknown) =>
                Promise.resolve(estado.resposta).then(onFulfilled);
            }
            return (...args: unknown[]) => {
              estado.registros.push({ tabela, metodo: String(prop), args });
              return novo;
            };
          },
        });
        return novo;
      },
    },
  };
});

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast }) }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));
vi.mock("@/hooks/useInventarioConfig", () => ({
  INVENTARIO_CONFIG_PADRAO: { threshold_divergencia: 2 },
  divergenciaExcedeTolerancia: () => false,
}));

import { useInventarioCiclico } from "../useInventarioCiclico";

function registrar() {
  estado.registros.length = 0;
}

describe("useInventarioCiclico — transicoes do ciclo (etapa 244)", () => {
  beforeEach(() => {
    registrar();
    estado.resposta = { data: [], error: null };
    toast.mockClear();
  });

  it("nao chama update ao iniciar ciclo concluido", async () => {
    const { result } = renderHook(() => useInventarioCiclico());
    await waitFor(() => expect(estado.registros.some((r) => r.metodo === "order")).toBe(true));

    registrar();
    estado.resposta = {
      data: { status: "concluido", data_inicio: "2026-11-01T00:00:00Z" },
      error: null,
    };

    let retorno = true;
    await act(async () => {
      retorno = await result.current.iniciarCiclo("c1");
    });

    expect(retorno).toBe(false);
    expect(estado.registros.some((r) => r.metodo === "update")).toBe(false);
    expect(toast).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Transição inválida", variant: "destructive" })
    );
  });

  it("nao reescreve data_inicio quando o ciclo ja tem valor", async () => {
    const { result } = renderHook(() => useInventarioCiclico());
    await waitFor(() => expect(estado.registros.some((r) => r.metodo === "order")).toBe(true));

    registrar();
    estado.resposta = {
      data: { status: "agendado", data_inicio: "2026-11-01T00:00:00Z" },
      error: null,
    };

    await act(async () => {
      await result.current.iniciarCiclo("c1");
    });

    const update = estado.registros.find((r) => r.metodo === "update");
    if (update) {
      expect(update.args[0]).toEqual({ status: "em_andamento" });
    }
  });

  it("filtra o update de iniciar por status agendado", async () => {
    const { result } = renderHook(() => useInventarioCiclico());
    await waitFor(() => expect(estado.registros.some((r) => r.metodo === "order")).toBe(true));

    registrar();
    estado.resposta = {
      data: { status: "agendado", data_inicio: "2026-11-01T00:00:00Z" },
      error: null,
    };

    await act(async () => {
      await result.current.iniciarCiclo("c1");
    });

    const eqs = estado.registros.filter((r) => r.metodo === "eq").map((r) => r.args);
    expect(eqs).toContainEqual(["status", "agendado"]);
  });

  it("filtra o update de finalizar por status em_andamento", async () => {
    const { result } = renderHook(() => useInventarioCiclico());
    await waitFor(() => expect(estado.registros.some((r) => r.metodo === "order")).toBe(true));

    registrar();
    estado.resposta = { data: { status: "em_andamento" }, error: null };

    await act(async () => {
      await result.current.finalizarCiclo("c1");
    });

    const eqs = estado.registros.filter((r) => r.metodo === "eq").map((r) => r.args);
    expect(eqs).toContainEqual(["status", "em_andamento"]);
  });

  it("exclui ciclo sem contagem mas filtra o delete por status", async () => {
    const { result } = renderHook(() => useInventarioCiclico());
    await waitFor(() => expect(estado.registros.some((r) => r.metodo === "order")).toBe(true));

    registrar();
    estado.resposta = { data: [{ id: "c1" }], error: null };

    let retorno = false;
    await act(async () => {
      retorno = await result.current.deleteCiclo("c1");
    });

    expect(retorno).toBe(true);
    const ins = estado.registros.filter((r) => r.metodo === "in").map((r) => r.args);
    expect(ins).toContainEqual(["status", ["agendado", "em_andamento", "cancelado"]]);
    expect(toast).toHaveBeenCalledWith(expect.objectContaining({ title: "Ciclo excluído" }));
  });

  it("nao confirma exclusao quando o ciclo saiu do status permitido", async () => {
    const { result } = renderHook(() => useInventarioCiclico());
    await waitFor(() => expect(estado.registros.some((r) => r.metodo === "order")).toBe(true));

    registrar();
    estado.resposta = { data: [], error: null };

    let retorno = true;
    await act(async () => {
      retorno = await result.current.deleteCiclo("c1");
    });

    expect(retorno).toBe(false);
    expect(toast).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Ciclo não excluído", variant: "destructive" })
    );
  });
});
