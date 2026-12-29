import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useDesafiosDiarios } from "../useDesafiosDiarios";
import { dataLocalISO } from "@/lib/dataLocal";

const invokeFnMock = vi.fn();
let desafiosDiariosRespostas: Array<{ data: unknown; error: unknown }> = [];
let desafiosDiariosChamadas = 0;

const criarBuilder = (responder: () => { data: unknown; error: unknown }) => {
  const builder: Record<string, unknown> = {};
  builder.select = () => builder;
  builder.eq = () => builder;
  builder.in = () => builder;
  builder.limit = () => builder;
  builder.order = () => builder;
  builder.range = () => builder;
  builder.then = (aoResolver: (v: unknown) => unknown, aoRejeitar?: (e: unknown) => unknown) =>
    Promise.resolve(responder()).then(aoResolver, aoRejeitar);
  return builder;
};

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (tabela: string) => {
      if (tabela === "desafios_usuarios") {
        return criarBuilder(() => ({ data: [], error: null }));
      }
      desafiosDiariosChamadas += 1;
      const resposta = desafiosDiariosRespostas.shift() ?? { data: [], error: null };
      return criarBuilder(() => resposta);
    },
  },
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "user-1" } }),
}));

vi.mock("@/lib/edge/invoke", () => ({
  invokeFn: (...args: unknown[]) => invokeFnMock(...args),
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

const desafiosDoDia = [
  {
    id: "d1",
    titulo: "Triador Iniciante",
    descricao: "Complete 5 triagens hoje",
    tipo: "triagem",
    meta: 5,
    xp_recompensa: 50,
    dificuldade: "facil",
    data_ativo: "2026-12-21",
  },
];

describe("useDesafiosDiarios — geracao automatica (F188)", () => {
  beforeEach(() => {
    invokeFnMock.mockReset();
    desafiosDiariosChamadas = 0;
    desafiosDiariosRespostas = [];
  });

  it("pede a geracao do dia uma vez e recarrega quando o dia carrega vazio", async () => {
    desafiosDiariosRespostas = [
      { data: [], error: null },
      { data: desafiosDoDia, error: null },
    ];
    invokeFnMock.mockResolvedValue({ success: true });

    const { result } = renderHook(() => useDesafiosDiarios());

    await waitFor(() => expect(result.current.desafios).toHaveLength(1));
    expect(invokeFnMock).toHaveBeenCalledTimes(1);
    expect(invokeFnMock).toHaveBeenCalledWith("gerar-desafios-diarios", {
      data: dataLocalISO(),
    });
    expect(desafiosDiariosChamadas).toBe(2);
  });

  it("nao pede geracao quando o dia ja tem desafios", async () => {
    desafiosDiariosRespostas = [{ data: desafiosDoDia, error: null }];
    invokeFnMock.mockResolvedValue({ success: true });

    const { result } = renderHook(() => useDesafiosDiarios());

    await waitFor(() => expect(result.current.desafios).toHaveLength(1));
    expect(invokeFnMock).not.toHaveBeenCalled();
  });

  it("nao pede geracao quando a leitura falhou (evita mascarar erro de permissao)", async () => {
    desafiosDiariosRespostas = [{ data: null, error: { message: "sem permissao" } }];
    invokeFnMock.mockResolvedValue({ success: true });

    const { result } = renderHook(() => useDesafiosDiarios());

    await waitFor(() => expect(result.current.error).toBe("Falha ao carregar desafios"));
    expect(invokeFnMock).not.toHaveBeenCalled();
  });
});
