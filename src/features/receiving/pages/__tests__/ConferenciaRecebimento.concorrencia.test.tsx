// O UPDATE da conferencia ia sem `.eq("version")` e sem `.select()`: duas conferencias do
// mesmo lote sobrescreviam uma a outra, e um UPDATE barrado pela RLS (0 linhas, sem erro no
// PostgREST) navegava para /recebimento como se tivesse gravado.
import { configure, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import "@testing-library/jest-dom";
// A tela usa `t()` para os textos novos (namespace `fluxo`); sem inicializar o i18next o
// react-i18next devolve a chave crua e a asserção de texto nao encontraria nada.
import i18n from "@/i18n";

// O padrao do waitFor e 1 s, e a primeira montagem desta tela passa disso com a maquina cheia: o
// teste falhava sem defeito nenhum. O limite por teste acompanha.
configure({ asyncUtilTimeout: 10_000 });
vi.setConfig({ testTimeout: 40_000 });

const { estado, updateMock, upsertMock, insertRastreamento, navigateMock, toastMock } = vi.hoisted(
  () => ({
    estado: {
      linhasAfetadas: [] as { id: string }[],
      filtros: [] as [string, unknown][],
      lotes: [] as Record<string, unknown>[],
    },
    updateMock: vi.fn(),
    upsertMock: vi.fn(),
    insertRastreamento: vi.fn(),
    navigateMock: vi.fn(),
    toastMock: vi.fn(),
  })
);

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
  useRecebimentos: () => ({ recebimentos: estado.lotes, isLoading: false, error: null }),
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
    // Etapa 058: guarda de transicao (so recebido/em_conferencia avancam).
    in: (coluna: string, valores: unknown[]) => {
      estado.filtros.push([coluna, valores]);
      return cadeia;
    },
    select: () => Promise.resolve({ data: estado.linhasAfetadas, error: null }),
  };
  return {
    supabase: {
      // F136: a tela passou a ler o usuario logado para gravar o autor da conferencia
      // (`conferido_por`). Sem este mock a chamada explode e o salvamento nem chega no UPDATE.
      auth: {
        getUser: () => Promise.resolve({ data: { user: { id: "usuario-1" } }, error: null }),
      },
      from: (tabela: string) => {
        if (tabela === "produtos") {
          // F344: o botao de produto agora confere o codigo lido contra SKU/EAN.
          return {
            select: () => ({
              eq: () => ({
                maybeSingle: () =>
                  Promise.resolve({
                    data: { sku: "SKU-1", barcode: "7890000000011" },
                    error: null,
                  }),
              }),
            }),
          };
        }
        if (tabela === "posicoes_estoque") {
          // F344: a posicao agora e lida pelo codigo bipado (`.eq("codigo", ...)`).
          return {
            select: () => ({
              eq: () => ({
                maybeSingle: () =>
                  Promise.resolve({
                    data: { id: "pos-1", codigo: "P-01", status: "livre" },
                    error: null,
                  }),
              }),
            }),
          };
        }
        if (tabela === "estoque_posicao") {
          return { upsert: upsertMock.mockResolvedValue({ error: null }) };
        }
        if (tabela === "rastreamento_historico") {
          // Evento de conferencia: o save o registra e segue; sem este mock o insert estourava
          // e o erro era engolido pelo log, escondendo falha real de gravacao.
          return { insert: insertRastreamento.mockResolvedValue({ error: null }) };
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
  // F344: cada botao abre o leitor de codigo; o valor lido e o que libera a trava.
  const lerCodigo = async (botao: RegExp, codigo: string) => {
    await usuario.click(screen.getByRole("button", { name: botao }));
    await usuario.type(screen.getByLabelText(/Leitor USB/i), codigo);
    await usuario.click(screen.getByRole("button", { name: /Ler c[oó]digo/i }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  };
  await lerCodigo(/Escanear Produto/i, "SKU-1");
  await lerCodigo(/Escanear Endere/i, "P-01");
  const confirmar = screen.getByRole("button", { name: /Confirmar Confer/i });
  await waitFor(() => expect(confirmar).toBeEnabled());
  await usuario.click(confirmar);
};

describe("ConferenciaRecebimento — lock otimista no salvamento", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
  });

  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    estado.linhasAfetadas = [];
    estado.filtros = [];
    estado.lotes = [lote];
  });

  it("filtra por id e version e navega quando a linha e gravada", async () => {
    estado.linhasAfetadas = [{ id: "lote-1" }];

    await salvar();

    // U-008: a volta para a lista usa `replace`, para o Voltar do navegador nao reabrir a
    // conferencia que acabou de ser gravada.
    await waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith("/recebimento", { replace: true })
    );
    expect(estado.filtros).toEqual([
      ["id", "lote-1"],
      ["version", 7],
      // Etapa 058: so lote ainda em conferencia pode avancar para conferido/divergencia.
      ["status", ["recebido", "em_conferencia"]],
    ]);
  });

  it("com outro lote na fila, oferece o proximo item em vez de voltar a lista (U-138)", async () => {
    estado.linhasAfetadas = [{ id: "lote-1" }];
    estado.lotes = [lote, { ...lote, id: "lote-2", numero_lote: "LOTE-2", status: "recebido" }];

    await salvar();

    await waitFor(() => expect(screen.getByText(/Próximo item: LOTE-2/)).toBeInTheDocument());
    expect(navigateMock).not.toHaveBeenCalled();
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

  // F135: recebimento de ate 100 un chega com 1 volume. Volume apenas nao conferido nao e
  // inconsistencia — o alerta vermelho pulsante aparecia antes de o operador comecar a conferir.
  it("nao acusa inconsistencia com volume recem-aberto e ainda nao conferido", async () => {
    estado.lotes = [{ ...lote, quantidade_inicial: 80, quantidade_pedida: 80 }];

    render(
      <MemoryRouter>
        <ConferenciaRecebimento />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText(/LOTE-1/)).toBeInTheDocument());
    expect(screen.queryByText(/Inconsistência Detectada/i)).not.toBeInTheDocument();
  });
});
