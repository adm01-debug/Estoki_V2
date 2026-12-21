import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GlobalSearchDialog } from "../GlobalSearchDialog";

const navigateMock = vi.fn();

vi.mock("react-router-dom", async () => {
  const atual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return { ...atual, useNavigate: () => navigateMock };
});

// Cada tabela devolve uma linha quando o termo bate; o resto fica vazio.
const resposta = (campo: string, titulo: string, id: string) => ({
  data: [{ id, [campo]: titulo }],
  error: null,
});

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (tabela: string) => ({
      select: () => ({
        ilike: () => ({
          limit: async () => {
            if (tabela === "produtos") {
              return { data: [{ id: "prod-9", nome: "Caneca Azul", sku: "CAN-9" }], error: null };
            }
            if (tabela === "lotes") {
              return resposta("numero_lote", "LOTE-9", "lote-9");
            }
            if (tabela === "posicoes_estoque") {
              return resposta("codigo", "A-09-01", "pos-9");
            }
            return { data: [], error: null };
          },
        }),
      }),
    }),
  },
}));

beforeEach(() => {
  navigateMock.mockReset();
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

describe("GlobalSearchDialog", () => {
  it("abre o produto encontrado em vez de so a lista", async () => {
    abrir();
    await userEvent.type(screen.getByPlaceholderText("O que você está procurando?"), "caneca");
    const item = await screen.findByText("Caneca Azul");
    await userEvent.click(item);
    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("/produtos?produto=prod-9"));
  });

  it("abre a trilha do lote e os detalhes da posicao encontrados", async () => {
    abrir();
    await userEvent.type(screen.getByPlaceholderText("O que você está procurando?"), "LOTE-9");
    await userEvent.click(await screen.findByText("LOTE-9"));
    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("/lotes?verLote=lote-9"));

    await userEvent.type(screen.getByPlaceholderText("O que você está procurando?"), "A-09");
    await userEvent.click(await screen.findByText("A-09-01"));
    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("/posicoes?posicao=pos-9"));
  });
});
