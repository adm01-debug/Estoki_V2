import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GlobalSearchDialog } from "../GlobalSearchDialog";

const navigateMock = vi.fn();

vi.mock("react-router-dom", async () => {
  const atual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return { ...atual, useNavigate: () => navigateMock };
});

// Cada tabela devolve uma linha quando o termo bate com ela.
const linhas: Record<string, unknown[]> = {
  produtos: [{ id: "prod-9", nome: "Caneca Azul", sku: "CAN-9" }],
  lotes: [{ id: "lote-9", numero_lote: "LOTE-9", fornecedor: "Fornecedor A" }],
  posicoes_estoque: [{ id: "pos-9", codigo: "A-09-01", zona: "A" }],
};

const falhaEm = vi.hoisted(() => ({ tabela: "" }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (tabela: string) => ({
      select: () => ({
        ilike: () => ({
          limit: async () =>
            tabela === falhaEm.tabela
              ? { data: null, error: { message: "falha" } }
              : { data: linhas[tabela] ?? [], error: null },
        }),
      }),
    }),
  },
}));

beforeEach(() => {
  navigateMock.mockReset();
  falhaEm.tabela = "";
  localStorage.clear();
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.scrollIntoView ??= () => {};
});

const abrir = () =>
  render(
    <MemoryRouter>
      <GlobalSearchDialog open onOpenChange={() => {}} />
    </MemoryRouter>
  );

const buscar = async (termo: string) => {
  fireEvent.change(screen.getByPlaceholderText("O que você está procurando?"), {
    target: { value: termo },
  });
  await screen.findByText("Resultados do Banco (3)");
  return screen.getAllByRole("group")[0];
};

describe("GlobalSearchDialog", () => {
  it("leva o produto encontrado para a ficha dele, nao para a lista", async () => {
    abrir();
    const grupo = await buscar("caneca");
    await userEvent.click(within(grupo).getAllByRole("option")[0]);
    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("/produtos?produto=prod-9"));
  });

  it("leva o lote para a trilha e a posicao para os detalhes", async () => {
    abrir();
    const grupo = await buscar("LOTE-9");
    const opcoes = within(grupo).getAllByRole("option");
    await userEvent.click(opcoes.find((o) => o.textContent?.includes("LOTE-9"))!);
    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("/lotes?verLote=lote-9"));

    await userEvent.click(opcoes.find((o) => o.textContent?.includes("A-09-01"))!);
    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("/posicoes?posicao=pos-9"));
  });

  it("leva o pedido encontrado para o proprio pedido", async () => {
    linhas.orders = [{ id: "ped-9", codigo: "PED-TESTE", cliente_nome: "Cliente A" }];
    abrir();
    fireEvent.change(screen.getByPlaceholderText("O que você está procurando?"), {
      target: { value: "PED-ção #1" },
    });
    await screen.findByText("Resultados do Banco (4)");
    fireEvent.click(screen.getByText("Pedido"));
    expect(navigateMock).toHaveBeenCalledWith("/pedidos/ped-9");
    expect(navigateMock).toHaveBeenCalledTimes(1);
    delete linhas.orders;
  });

  it("falha na consulta mostra erro, nao 'nenhum resultado'", async () => {
    falhaEm.tabela = "orders";
    abrir();
    await buscar("cane");
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByText("Nenhum resultado encontrado.")).toBeNull();
  });
});
