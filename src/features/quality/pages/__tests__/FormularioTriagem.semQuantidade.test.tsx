import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import "@testing-library/jest-dom";
import i18n from "@/i18n";
import { chaveRascunho } from "@/hooks/useDraft";

vi.mock("react-router-dom", async () => {
  const real = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...real,
    useParams: () => ({ id: rotaAtual.id }),
  };
});

// As referencias precisam ser ESTAVEIS entre renders: o efeito de carregamento da tela depende
// de `[id, triagens]`, e um array novo a cada chamada do mock faria o efeito rodar sem parar
// (no app a estabilidade vem do cache do TanStack Query).
// F033: a rota pode chegar sem `:id`; o teste troca o parametro antes de renderizar.
const rotaAtual = vi.hoisted(() => ({ id: "triagem-1" as string | undefined }));

const { triagens, retornoTimer, retornoFotos } = vi.hoisted(() => {
  const triagem = {
    id: "triagem-1",
    lote_id: "lote-1",
    produto_id: "prod-1",
    produto_nome: "Camiseta",
    produto_sku: "SKU-1",
    lotes: undefined as unknown,
    data_fim: null,
    resultado: null,
  };
  return {
    triagens: [triagem],
    retornoTimer: {
      elapsedSeconds: 120,
      formattedTime: "02:00",
      isRunning: true,
      start: () => undefined,
      pause: () => undefined,
      reset: () => undefined,
      stop: () => 120,
      startTime: new Date(),
    },
    retornoFotos: {
      fotos: [] as unknown[],
      uploading: false,
      addFotoFromFile: () => undefined,
      removeFoto: () => undefined,
      requisitosAtendidos: false,
      salvarFotosTriagem: () => undefined,
    },
  };
});

const updateTriagem = { mutateAsync: vi.fn() };

// O crédito de XP não pode mais sair do browser: `adicionar_xp` tem o EXECUTE revogado
// de `authenticated`, então a tela chama a edge `grant-xp` (service role).
const { invokeFnXp } = vi.hoisted(() => ({
  invokeFnXp: vi.fn(async () => ({ bonus: { quantidade: 50 } })),
}));
vi.mock("@/lib/edge/invoke", () => ({ invokeFn: invokeFnXp }));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "user-teste" }, role: "operador" }),
}));
vi.mock("../../hooks/useTriagens", () => ({
  useTriagens: () => ({ triagens, isLoading: false, updateTriagem }),
}));

vi.mock("@/hooks/useTriagemTimer", () => ({ useTriagemTimer: () => retornoTimer }));

vi.mock("@/hooks/useTriagemFotos", () => ({ useTriagemFotos: () => retornoFotos }));

vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/molecules/navigation/PersistentStepper", () => ({
  PersistentStepper: ({ currentStep }: { currentStep: number }) => (
    <div data-testid="stepper">etapa {currentStep}</div>
  ),
}));
vi.mock("@/components/common/LeaveGuard", () => ({ LeaveGuard: () => null }));
vi.mock("../../components/AmostragemAutomatica", () => ({
  AmostragemAutomatica: ({ tamanhoLote }: { tamanhoLote: number }) => (
    <div>amostragem de {tamanhoLote}</div>
  ),
}));
vi.mock("../../components/DefeitoHistorico", () => ({
  DefeitoHistorico: () => null,
  derivaHistoricoDefeitos: () => ({ historico: [], totalTriagens: 0 }),
}));
vi.mock("../../components/FotosLoteObrigatorias", () => ({ FotosLoteObrigatorias: () => null }));
vi.mock("../../components/formulario/ChecklistCard", () => ({ ChecklistCard: () => null }));
vi.mock("../../components/formulario/GruposReprovacaoCard", () => ({
  GruposReprovacaoCard: ({ onChange }: { onChange: (g: unknown[]) => void }) => (
    <button
      onClick={() =>
        onChange([
          { quantidade: 6, motivo: "rachadura", destino: "troca", foto_url: "https://x/1.jpg" },
          { quantidade: 8, motivo: "ziper", destino: "troca", foto_url: "https://x/2.jpg" },
        ])
      }
    >
      dois grupos
    </button>
  ),
}));
vi.mock("../../components/formulario/RelatorioTriagemCard", () => ({
  RelatorioTriagemCard: () => null,
}));
const { concluirTriagem } = vi.hoisted(() => ({
  concluirTriagem: vi.fn(async () => ({ resultado: "aprovado_parcial", evento: null })),
}));
vi.mock("../../services/triagemConclusao", async () => {
  const real = await vi.importActual<typeof import("../../services/triagemConclusao")>(
    "../../services/triagemConclusao"
  );
  return { ...real, concluirTriagem };
});
vi.mock("../../components/formulario/VisualDefectTagging", () => ({
  VisualDefectTagging: () => null,
}));
vi.mock("../../components/formulario/RepairControlWorkflow", () => ({
  RepairControlWorkflow: () => null,
}));

const FormularioTriagem = (await import("../FormularioTriagem")).default;

function renderizar(rota = "/triagem/triagem-1") {
  return render(
    <MemoryRouter initialEntries={[rota]}>
      <FormularioTriagem />
    </MemoryRouter>
  );
}

// E415: lote sem quantidade virava "100 UNIDADES", total 100 e caixas de 50.
function abrir(etapa: number, lotes?: unknown) {
  triagens[0].lotes = lotes;
  renderizar(`/triagem/triagem-1?etapa=${etapa}`);
}

describe("FormularioTriagem: quantidade do lote (E415)", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
  });

  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
  });

  it("sem quantidade: cabecalho e volumes dizem que nao foi informada", async () => {
    abrir(0, {});
    expect(await screen.findByText("QUANTIDADE NÃO INFORMADA")).toBeInTheDocument();
    expect(screen.queryByText(/100 UNIDADES/)).not.toBeInTheDocument();
    expect(screen.getByText("Esperado").parentElement).toHaveTextContent("não informado");
    expect(screen.getByText("Divergência").parentElement).toHaveTextContent("—");
    expect(screen.queryByText("Esperado: 50 un")).not.toBeInTheDocument();
  });

  it("sem quantidade: a amostragem nao abre e nao trava a etapa", async () => {
    abrir(1, {});
    expect(await screen.findByText(/a amostragem não está disponível/)).toBeInTheDocument();
    expect(screen.queryByText(/amostragem de/)).not.toBeInTheDocument();
    expect(screen.queryByText(i18n.t("fluxo.pendencias.amostragem"))).not.toBeInTheDocument();
  });

  it("sem quantidade: mostra so o total informado, sem discrepancia", async () => {
    abrir(4, {});
    await userEvent.type(await screen.findByLabelText("Aprovados"), "86");
    expect(screen.queryByText(/Diferença de/)).not.toBeInTheDocument();
    expect(screen.queryByText(/86 \/ /)).not.toBeInTheDocument();
  });

  it("com quantidade e sem volumes declarados: um volume so, com a quantidade do lote", async () => {
    abrir(0, { quantidade_inicial: 120 });
    expect(await screen.findByText("120 UNIDADES")).toBeInTheDocument();
    expect(screen.getAllByText("Esperado: 120 un")).toHaveLength(1);
    expect(screen.queryByText("Esperado: 50 un")).not.toBeInTheDocument();
    expect(screen.getByText("Esperado").parentElement).toHaveTextContent("120");
  });

  it("com quantidade: amostragem e discrepancia usam o lote", async () => {
    abrir(1, { quantidade_inicial: 120 });
    expect(await screen.findByText("amostragem de 120")).toBeInTheDocument();
    expect(screen.getByText(i18n.t("fluxo.pendencias.amostragem"))).toBeInTheDocument();
  });

  it("usa os volumes declarados no recebimento", async () => {
    abrir(0, {
      quantidade_inicial: 120,
      volumes_conferencia: [
        { numero: "01", qtdContada: 70 },
        { numero: "02", qtdContada: 50 },
      ],
    });
    expect(await screen.findByText("Esperado: 70 un")).toBeInTheDocument();
    expect(screen.getByText("Esperado: 50 un")).toBeInTheDocument();
  });
});
