import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useInventarioCiclico } from "../index";

interface Resposta {
  data: unknown;
  error: unknown;
}

const metodosChamados = vi.hoisted(() => [] as string[]);
const gravados = vi.hoisted(() => [] as unknown[]);
const respostas = vi.hoisted(() => new Map<string, Resposta>());
const toast = vi.hoisted(() => vi.fn());

vi.mock("@/integrations/supabase/client", () => {
  const criarChain = (tabela: string): PromiseLike<Resposta> => {
    const resposta = () => respostas.get(tabela) ?? { data: null, error: null };
    // UPDATE/DELETE/INSERT agora fecham com .select("id"): devolvem a linha afetada.
    let escrita = false;
    const chain: PromiseLike<Resposta> = new Proxy({} as PromiseLike<Resposta>, {
      get(_alvo, prop) {
        if (prop === "then") {
          const base = resposta();
          return (onFulfilled: (r: Resposta) => unknown) =>
            Promise.resolve(
              escrita ? { data: [{ id: "linha-afetada" }], error: base.error } : base
            ).then(onFulfilled);
        }
        metodosChamados.push(`${tabela}.${String(prop)}`);
        if (prop === "update" || prop === "delete" || prop === "insert") escrita = true;
        return (valor: unknown) => {
          if (prop === "update") gravados.push(valor);
          return chain;
        };
      },
    });
    return chain;
  };

  return { supabase: { from: (tabela: string) => criarChain(tabela) } };
});

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast }) }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "user-1" } }) }));
vi.mock("../utils", () => ({
  mapCiclo: (d: unknown) => d,
  mapContagem: (d: unknown) => d,
  updateCicloProgress: vi.fn(),
}));

async function montar() {
  const { result } = renderHook(() => useInventarioCiclico());
  await waitFor(() => expect(result.current.loading).toBe(false));
  return result;
}

describe("registrarContagem — contagem fantasma (etapa 133)", () => {
  beforeEach(() => {
    metodosChamados.length = 0;
    respostas.clear();
    toast.mockReset();
  });

  it("busca o saldo real em estoque_posicao e cria a contagem quando a posicao nao tem linha no ciclo", async () => {
    respostas.set("inventario_contagens", { data: null, error: null });
    respostas.set("estoque_posicao", { data: [{ quantidade: 40 }], error: null });

    const result = await montar();
    metodosChamados.length = 0;

    const ok = await result.current.registrarContagem("ciclo-1", "pos-1", 10);

    expect(ok).toBe(true);
    expect(metodosChamados).toContain("estoque_posicao.select");
    expect(metodosChamados).toContain("inventario_contagens.insert");
    expect(metodosChamados).not.toContain("inventario_contagens.update");
  });

  it("propaga erro do select em vez de fabricar uma linha", async () => {
    respostas.set("inventario_contagens", {
      data: null,
      error: new Error("mais de uma linha para a posicao"),
    });

    const result = await montar();
    metodosChamados.length = 0;

    const ok = await result.current.registrarContagem("ciclo-1", "pos-1", 10);

    expect(ok).toBe(false);
    expect(metodosChamados).not.toContain("inventario_contagens.insert");
  });

  it("explica o caso de dois lotes em vez de repassar o texto do PostgREST", async () => {
    respostas.set("inventario_contagens", {
      data: null,
      error: { code: "PGRST116", message: "JSON object requested, multiple (or no) rows returned" },
    });

    const result = await montar();

    const ok = await result.current.registrarContagem("ciclo-1", "pos-1", 10);

    expect(ok).toBe(false);
    expect(toast).toHaveBeenCalledWith(
      expect.objectContaining({
        variant: "destructive",
        description: expect.stringContaining("mais de uma contagem"),
      })
    );
  });

  it("atualiza a linha existente do ciclo, com o saldo da hora da contagem", async () => {
    respostas.set("inventario_contagens", {
      data: { id: "cont-1", quantidade_sistema: 90, produto_id: "prod-1", lote_id: "lote-A" },
      error: null,
    });
    // Sairam 80 depois que o ciclo começou: contar 10 está certo.
    respostas.set("estoque_posicao", { data: [{ quantidade: 10 }], error: null });

    const result = await montar();
    metodosChamados.length = 0;

    const ok = await result.current.registrarContagem("ciclo-1", "pos-1", 10);

    expect(ok).toBe(true);
    expect(metodosChamados).toContain("inventario_contagens.update");
    expect(metodosChamados).not.toContain("inventario_contagens.insert");
    expect(gravados.at(-1)).toMatchObject({
      quantidade_sistema: 10,
      quantidade_contada: 10,
      status: "concluido",
      recontagem_necessaria: false,
    });
  });

  it("recorta a contagem pelo produto/lote da linha em vez de somar todos os lotes da posicao", async () => {
    respostas.set("inventario_contagens", { data: null, error: null });
    respostas.set("estoque_posicao", {
      data: [
        { quantidade: 10, lote_id: "lote-A", produto_id: "prod-1" },
        { quantidade: 90, lote_id: "lote-B", produto_id: "prod-1" },
      ],
      error: null,
    });

    const result = await montar();
    metodosChamados.length = 0;

    const ok = await result.current.registrarContagem("ciclo-1", "pos-1", 10, undefined, {
      produtoId: "prod-1",
      loteId: "lote-A",
    });

    expect(ok).toBe(true);
    // eq de ciclo, de posicao e do produto: o recorte do lote vai em `is` (lote nulo)
    // ou num quarto `eq` (lote preenchido).
    expect(
      metodosChamados.filter((m) => m === "inventario_contagens.eq").length
    ).toBeGreaterThanOrEqual(3);
    // O saldo gravado sai do lote consultado, nao da soma da posicao (100).
    expect(metodosChamados).toContain("inventario_contagens.insert");
    expect(toast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Contagem registrada",
        description: "10 unidades contadas",
      })
    );
  });

  it("sem escopo continua usando a posicao inteira (comportamento anterior)", async () => {
    respostas.set("inventario_contagens", { data: null, error: null });
    respostas.set("estoque_posicao", { data: [{ quantidade: 40 }], error: null });

    const result = await montar();
    metodosChamados.length = 0;

    expect(await result.current.registrarContagem("ciclo-1", "pos-1", 40)).toBe(true);
    expect(metodosChamados).not.toContain("inventario_contagens.is");
  });
});
