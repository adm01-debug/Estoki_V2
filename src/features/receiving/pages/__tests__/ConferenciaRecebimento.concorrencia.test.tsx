// O UPDATE da conferencia ia sem `.eq("version")` e sem `.select()`: duas conferencias do
// mesmo lote sobrescreviam uma a outra, e um UPDATE barrado pela RLS (0 linhas, sem erro no
// PostgREST) navegava para /recebimento como se tivesse gravado.
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import "@testing-library/jest-dom";

const { estado, updateMock, upsertMock, navigateMock, toastMock } = vi.hoisted(() => ({
  estado: {
    linhasAfetadas: [] as { id: string }[],
    filtros: [] as [string, unknown][],
  },
  updateMock: vi.fn(),
  upsertMock: vi.fn(),
  navigateMock: vi.fn(),
  toastMock: vi.fn(),
}));

vi.mock("react-router-dom", async () => {
  const real = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return { ...real, useNavigate: () => navigateMock, useParams: () => ({ id: "lote-1" }) };
});

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: toastMock }) }));

vi.mock("@/hooks/useBalanca", () => ({
  useBalanca: () => ({ suportado: false, conectada: false, leitura: null, historico: [] }),
}));

const lote = {
  id: "lote-1",
  numero_lote: "LOTE-1",
  produto_id: "prod-1",
  quantidade_inicial: 4,
  quantidade_atual: 4,
  quantidade_pedida: 4,
  status: "em_conferencia",
  version: 7,
  observacoes_conferencia: "",
  data_recebimento: new Date().toISOString(),
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

vi.mock("../../hooks/useRecebimentos", () => ({
  useRecebimentos: () => ({ recebimentos: [lote], isLoading: false, error: null }),
}));

vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/components/conferencia/ConferenciaForm", () => ({ ConferenciaForm: () => null }));
vi.mock("@/components/conferencia/BalancaCard", () => ({ BalancaCard: () => null }));
vi.mock("@/components/molecules/navigation/PersistentStepper", () => ({
  PersistentStepper: () => null,
}));
vi.mock("@/components/common/LeaveGuard", () => ({ LeaveGuard: () => null }));

vi.mock("@/integrations/supabase/client", () => {
  const cadeia = {
    eq: (coluna: string, valor: unknown) => {
      estado.filtros.push([coluna, valor]);
      return cadeia;
    },
    select: () => Promise.resolve({ data: estado.linhasAfetadas, error: null }),
  };
  return {
    supabase: {
      from: (tabela: string) => {
        if (tabela === "posicoes_estoque") {
          return {
            select: () => ({
              eq: () => ({
                limit: () => ({
                  maybeSingle: () => Promise.resolve({ data: { id: "pos-1" }, error: null }),
                }),
              }),
            }),
          };
        }
        if (tabela === "estoque_posicao") {
          return { upsert: upsertMock.mockResolvedValue({ error: null }) };
        }
        return {
          update: updateMock.mockImplementation(() => cadeia),
        };
      },
    },
  };
});

const ConferenciaRecebimento = (await import("../ConferenciaRecebimento")).default;

const salvar = async () => {
  const usuario = userEvent.setup();
  render(
    <MemoryRouter>
      <ConferenciaRecebimento />
    </MemoryRouter>
  );
  await usuario.click(screen.getByRole("button", { name: /Escanear Produto/i }));
  await usuario.click(screen.getByRole("button", { name: /Escanear Endere/i }));
  const confirmar = screen.getByRole("button", { name: /Confirmar Confer/i });
  await waitFor(() => expect(confirmar).toBeEnabled());
  await usuario.click(confirmar);
};

describe("ConferenciaRecebimento — lock otimista no salvamento", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    estado.linhasAfetadas = [];
    estado.filtros = [];
  });

  it("filtra por id e version e navega quando a linha e gravada", async () => {
    estado.linhasAfetadas = [{ id: "lote-1" }];

    await salvar();

    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("/recebimento"));
    expect(estado.filtros).toEqual([
      ["id", "lote-1"],
      ["version", 7],
    ]);
  });

  it("nao navega e avisa quando o UPDATE afeta 0 linhas (version divergente ou RLS)", async () => {
    estado.linhasAfetadas = [];

    await salvar();

    await waitFor(() => expect(toastMock).toHaveBeenCalled());
    expect(navigateMock).not.toHaveBeenCalledWith("/recebimento");
    expect(upsertMock).not.toHaveBeenCalled();
    const ultimo = toastMock.mock.calls.at(-1)?.[0] as Record<string, string>;
    expect(ultimo.variant).toBe("destructive");
    expect(ultimo.description).toContain("Sem permiss");
  });
});
