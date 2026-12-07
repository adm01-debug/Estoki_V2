import type { ReactNode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import { EdgeHttpError } from "@/lib/edge/invoke";
import { useDistribuicaoTarefas } from "../useDistribuicaoTarefas";

const { invokeFnMock, authMock, toastMock, filialMock } = vi.hoisted(() => ({
  invokeFnMock: vi.fn(),
  authMock: { podeSupervisor: true },
  filialMock: { atual: null as string | null },
  toastMock: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

vi.mock("@/lib/edge/invoke", async () => {
  const real = await vi.importActual<typeof import("@/lib/edge/invoke")>("@/lib/edge/invoke");
  return { ...real, invokeFn: invokeFnMock };
});
vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ hasRole: () => authMock.podeSupervisor }),
}));
vi.mock("sonner", () => ({ toast: toastMock }));
vi.mock("@/contexts/TenantContext", () => ({ useFilialAtual: () => filialMock.atual }));

const OP = "11111111-1111-4111-8111-111111111111";
const TAREFA = "22222222-2222-4222-8222-222222222222";
const FILIAL = "33333333-3333-4333-8333-333333333333";

function wrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const invalidar = vi.spyOn(client, "invalidateQueries");
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { Wrapper, invalidar };
}

describe("useDistribuicaoTarefas", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
  });
  beforeEach(() => {
    vi.clearAllMocks();
    authMock.podeSupervisor = true;
    filialMock.atual = null;
    invokeFnMock.mockImplementation(
      async (_nome: string, corpo?: { listar_operadores?: boolean }) => {
        if (corpo?.listar_operadores) {
          return { success: true, operadores: [{ id: OP, nome: "Ana", carga: 2 }] };
        }
        return { success: true, atribuidas: 1, operador_id: OP };
      }
    );
  });

  it("supervisor/admin carrega a lista de operadores", async () => {
    const { Wrapper } = wrapper();
    const { result } = renderHook(() => useDistribuicaoTarefas(), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.operadores).toHaveLength(1));
    expect(result.current.podeDistribuir).toBe(true);
    expect(invokeFnMock).toHaveBeenCalledWith("picking-assign", { listar_operadores: true });
  });

  it("com filial atual, lista, atribui e distribui enviando warehouse_id", async () => {
    filialMock.atual = FILIAL;
    const { Wrapper } = wrapper();
    const { result } = renderHook(() => useDistribuicaoTarefas(), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.operadores).toHaveLength(1));
    expect(invokeFnMock).toHaveBeenCalledWith("picking-assign", {
      listar_operadores: true,
      warehouse_id: FILIAL,
    });
    await act(async () => {
      await result.current.atribuir(TAREFA, OP);
      await result.current.distribuir(2);
    });
    expect(invokeFnMock).toHaveBeenCalledWith("picking-assign", {
      tarefa_id: TAREFA,
      operador_id: OP,
      warehouse_id: FILIAL,
    });
    expect(invokeFnMock).toHaveBeenCalledWith("picking-assign", {
      auto_assign: true,
      limite: 2,
      warehouse_id: FILIAL,
    });
  });

  it("expõe o mapa de responsáveis (admin/supervisor) separado dos operadores elegíveis", async () => {
    invokeFnMock.mockImplementation(async () => ({
      success: true,
      operadores: [{ id: OP, nome: "Ana", carga: 2 }],
      responsaveis: { [OP]: "Ana", [TAREFA]: "Administrador" },
    }));
    const { Wrapper } = wrapper();
    const { result } = renderHook(() => useDistribuicaoTarefas(), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.operadores).toHaveLength(1));
    expect(result.current.responsaveis[TAREFA]).toBe("Administrador");
  });

  it("operador não busca a lista nem pode distribuir", async () => {
    authMock.podeSupervisor = false;
    const { Wrapper } = wrapper();
    const { result } = renderHook(() => useDistribuicaoTarefas(), { wrapper: Wrapper });
    expect(result.current.podeDistribuir).toBe(false);
    expect(result.current.operadores).toEqual([]);
    expect(invokeFnMock).not.toHaveBeenCalled();
  });

  it("atribuir chama picking-assign, avisa e recarrega tarefas", async () => {
    const { Wrapper, invalidar } = wrapper();
    const { result } = renderHook(() => useDistribuicaoTarefas(), { wrapper: Wrapper });
    let ok = false;
    await act(async () => {
      ok = await result.current.atribuir(TAREFA, OP);
    });
    expect(ok).toBe(true);
    expect(invokeFnMock).toHaveBeenCalledWith("picking-assign", {
      tarefa_id: TAREFA,
      operador_id: OP,
    });
    expect(toastMock.success).toHaveBeenCalledWith("Tarefa atribuída ao operador.");
    expect(invalidar).toHaveBeenCalledWith({ queryKey: ["tarefas"] });
  });

  it("atribuir com 422 mostra a mensagem mapeada e devolve false", async () => {
    invokeFnMock.mockImplementation(
      async (_nome: string, corpo?: { listar_operadores?: boolean }) => {
        if (corpo?.listar_operadores) return { success: true, operadores: [] };
        throw new EdgeHttpError("picking-assign", "Tarefa está concluida", 422);
      }
    );
    const { Wrapper } = wrapper();
    const { result } = renderHook(() => useDistribuicaoTarefas(), { wrapper: Wrapper });
    let ok = true;
    await act(async () => {
      ok = await result.current.atribuir(TAREFA, OP);
    });
    expect(ok).toBe(false);
    expect(toastMock.error).toHaveBeenCalledWith(i18n.t("distribuicaoTarefas.erro.naoAceita"));
  });

  it("distribuir com atribuidas 0 avisa que não há tarefas pendentes", async () => {
    invokeFnMock.mockImplementation(
      async (_nome: string, corpo?: { listar_operadores?: boolean }) =>
        corpo?.listar_operadores
          ? { success: true, operadores: [] }
          : { success: true, atribuidas: 0, mensagem: "Sem tarefas pendentes." }
    );
    const { Wrapper } = wrapper();
    const { result } = renderHook(() => useDistribuicaoTarefas(), { wrapper: Wrapper });
    await act(async () => {
      await result.current.distribuir(5);
    });
    expect(invokeFnMock).toHaveBeenCalledWith("picking-assign", { auto_assign: true, limite: 5 });
    expect(toastMock.info).toHaveBeenCalledWith("Sem tarefas pendentes para distribuir.");
  });

  it("distribuir com sucesso informa quantas tarefas foram atribuídas", async () => {
    invokeFnMock.mockImplementation(
      async (_nome: string, corpo?: { listar_operadores?: boolean }) =>
        corpo?.listar_operadores
          ? { success: true, operadores: [] }
          : { success: true, atribuidas: 3, operador_id: OP, automatico: true }
    );
    const { Wrapper } = wrapper();
    const { result } = renderHook(() => useDistribuicaoTarefas(), { wrapper: Wrapper });
    await act(async () => {
      await result.current.distribuir(3);
    });
    expect(toastMock.success).toHaveBeenCalledWith("3 tarefas atribuídas.");
  });
});
