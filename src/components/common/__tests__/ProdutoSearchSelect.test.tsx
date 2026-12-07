import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProdutoSearchSelect } from "../ProdutoSearchSelect";

const { limitMock, orMock } = vi.hoisted(() => ({ limitMock: vi.fn(), orMock: vi.fn() }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: vi.fn(() => {
      const chain: Record<string, unknown> = {};
      chain.select = vi.fn(() => chain);
      chain.order = vi.fn(() => chain);
      chain.limit = (n: number) => {
        limitMock(n);
        return chain;
      };
      chain.or = (f: string) => {
        orMock(f);
        return chain;
      };
      chain.eq = vi.fn(() => chain);
      chain.maybeSingle = vi.fn(async () => ({ data: null, error: null }));
      chain.then = (ok: (v: unknown) => unknown) =>
        Promise.resolve({
          data: [{ id: "p-1", nome: "Alpha", sku: "AAA-1" }],
          error: null,
        }).then(ok);
      return chain;
    }),
  },
}));

const montar = (onChange = vi.fn()) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <ProdutoSearchSelect value="" onChange={onChange} ariaLabel="picker" />
    </QueryClientProvider>
  );
  return onChange;
};

beforeEach(() => {
  limitMock.mockClear();
  orMock.mockClear();
  // cmdk usa estas duas APIs, ausentes no jsdom.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.scrollIntoView ??= () => {};
});

describe("ProdutoSearchSelect", () => {
  it("busca no servidor, 50 por vez, em vez de carregar o catalogo inteiro", async () => {
    montar();
    fireEvent.click(screen.getByRole("combobox", { name: "picker" }));
    await screen.findByText("AAA-1 · Alpha");
    expect(limitMock).toHaveBeenCalledWith(50);
    expect(orMock).not.toHaveBeenCalled(); // sem termo, sem filtro
  });

  it("escolher devolve id e produto", async () => {
    const onChange = montar();
    fireEvent.click(screen.getByRole("combobox", { name: "picker" }));
    fireEvent.click(await screen.findByText("AAA-1 · Alpha"));
    expect(onChange).toHaveBeenCalledWith("p-1", { id: "p-1", nome: "Alpha", sku: "AAA-1" });
  });

  it("termo digitado vira filtro por nome ou SKU, sem caracteres que quebram o filtro", async () => {
    montar();
    fireEvent.click(screen.getByRole("combobox", { name: "picker" }));
    const caixa = await screen.findByRole("combobox", { name: "" }).catch(() => null);
    const input = (caixa ?? document.querySelector("input")) as HTMLInputElement;
    fireEvent.change(input, { target: { value: "ab,c(d)%" } });
    await waitFor(() => expect(orMock).toHaveBeenCalled(), { timeout: 2000 });
    expect(orMock).toHaveBeenLastCalledWith("nome.ilike.%ab c d%,sku.ilike.%ab c d%");
  });
});
