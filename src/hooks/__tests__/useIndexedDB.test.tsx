import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useIndexedDB } from "../useIndexedDB";

/** Banco falso minimo: cada open devolve uma conexao que registra se foi fechada. */
function montarIndexedDB() {
  const conexoes: { fechada: boolean; close: () => void }[] = [];
  const dados = new Map<string, unknown>();

  const criarConexao = () => {
    const conexao = {
      fechada: false,
      objectStoreNames: { contains: () => true },
      close: () => {
        conexao.fechada = true;
      },
      createObjectStore: () => undefined,
      transaction: () => ({
        objectStore: () => ({
          get: (id: string) => {
            const req: Record<string, unknown> = {};
            setTimeout(() => {
              req.result = dados.get(id);
              (req.onsuccess as (() => void) | undefined)?.();
            }, 0);
            return req;
          },
          put: (valor: { id: string }) => {
            const req: Record<string, unknown> = {};
            dados.set(valor.id, valor);
            setTimeout(() => (req.onsuccess as (() => void) | undefined)?.(), 0);
            return req;
          },
          delete: (id: string) => {
            const req: Record<string, unknown> = {};
            dados.delete(id);
            setTimeout(() => (req.onsuccess as (() => void) | undefined)?.(), 0);
            return req;
          },
        }),
      }),
    };
    conexoes.push(conexao);
    return conexao;
  };

  const indexedDB = {
    open: () => {
      const req: Record<string, unknown> = { result: criarConexao() };
      setTimeout(() => (req.onsuccess as (() => void) | undefined)?.(), 0);
      return req;
    },
  };

  return { indexedDB, conexoes };
}

describe("useIndexedDB (F418)", () => {
  const original = globalThis.indexedDB;
  let cenario: ReturnType<typeof montarIndexedDB>;
  let spyError: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    cenario = montarIndexedDB();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).indexedDB = cenario.indexedDB;
    spyError = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).indexedDB = original;
    spyError.mockRestore();
  });

  it("fecha a conexao que realmente foi aberta ao desmontar", async () => {
    const { result, unmount } = renderHook(() => useIndexedDB("cache", "itens"));

    await waitFor(() => expect(result.current.isReady).toBe(true));
    expect(cenario.conexoes[0].fechada).toBe(false);

    unmount();

    expect(cenario.conexoes[0].fechada).toBe(true);
  });

  it("fecha a conexao quando o banco e trocado", async () => {
    const { result, rerender } = renderHook(({ nome }) => useIndexedDB(nome, "itens"), {
      initialProps: { nome: "cache-a" },
    });
    await waitFor(() => expect(result.current.isReady).toBe(true));

    rerender({ nome: "cache-b" });
    await waitFor(() => expect(cenario.conexoes.length).toBe(2));
    await waitFor(() => expect(result.current.isReady).toBe(true));

    expect(cenario.conexoes[0].fechada).toBe(true);
    expect(cenario.conexoes[1].fechada).toBe(false);
  });

  it("grava, le e remove o registro", async () => {
    const { result } = renderHook(() => useIndexedDB("cache", "itens"));
    await waitFor(() => expect(result.current.isReady).toBe(true));

    await act(async () => {
      expect(await result.current.set({ id: "p1", nome: "Caneca" })).toBe(true);
    });
    await act(async () => {
      expect(await result.current.get("p1")).toEqual({ id: "p1", nome: "Caneca" });
    });
    await act(async () => {
      expect(await result.current.remove("p1")).toBe(true);
    });
    await act(async () => {
      expect(await result.current.get("p1")).toBeUndefined();
    });
  });

  it("expoe o erro quando o banco nao abre", async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).indexedDB = {
      open: () => {
        const req: Record<string, unknown> = {};
        setTimeout(() => {
          req.error = new Error("bloqueado");
          (req.onerror as (() => void) | undefined)?.();
        }, 0);
        return req;
      },
    };

    const { result } = renderHook(() => useIndexedDB("cache", "itens"));

    await waitFor(() => expect(result.current.error?.message).toBe("bloqueado"));
    expect(result.current.isReady).toBe(false);
  });
});
