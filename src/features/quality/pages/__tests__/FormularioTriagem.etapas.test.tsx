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
    quantidade_total: 100,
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
vi.mock("../../components/formulario/TriagemHeaderCard", () => ({
  TriagemHeaderCard: ({ taktTime, tempoEstimado }: { taktTime: string; tempoEstimado: string }) => (
    <div>
      <span data-testid="takt">{taktTime}</span>
      <span data-testid="estimado">{tempoEstimado}</span>
    </div>
  ),
}));
vi.mock("../../components/VolumeContagem", () => ({ VolumeContagem: () => null }));
vi.mock("../../components/AmostragemAutomatica", () => ({ AmostragemAutomatica: () => null }));
vi.mock("../../components/DefeitoHistorico", () => ({
  DefeitoHistorico: () => null,
  derivaHistoricoDefeitos: () => ({ historico: [], totalTriagens: 0 }),
}));
vi.mock("../../components/FotosLoteObrigatorias", () => ({ FotosLoteObrigatorias: () => null }));
vi.mock("../../components/formulario/ChecklistCard", () => ({ ChecklistCard: () => null }));
vi.mock("../../components/formulario/ResultadoInspecaoCard", () => ({
  ResultadoInspecaoCard: ({
    setQuantidadeAprovada,
  }: {
    setQuantidadeAprovada: (n: number) => void;
  }) => <button onClick={() => setQuantidadeAprovada(86)}>aprovar 86</button>,
}));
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

describe("FormularioTriagem — etapa na URL e rascunho", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
  });

  beforeEach(() => {
    window.localStorage.clear();
    rotaAtual.id = "triagem-1";
    vi.clearAllMocks();
  });

  it("U-015: sem ?etapa= comeca na fase 1", async () => {
    renderizar();
    expect(await screen.findByTestId("stepper")).toHaveTextContent("etapa 0");
    expect(screen.getByText(/Fase 1: Conferência de Volumes/)).toBeInTheDocument();
  });

  it("U-015: ?etapa=2 abre direto na fase do checklist", async () => {
    renderizar("/triagem/triagem-1?etapa=2");
    expect(await screen.findByTestId("stepper")).toHaveTextContent("etapa 2");
  });

  it("U-015: etapa fora da faixa e limitada ao ultimo passo", async () => {
    renderizar("/triagem/triagem-1?etapa=99");
    expect(await screen.findByTestId("stepper")).toHaveTextContent("etapa 4");
  });

  it("U-015: o botao Voltar anda a etapa pela URL", async () => {
    renderizar("/triagem/triagem-1?etapa=3");
    await userEvent.click(await screen.findByRole("button", { name: "Voltar" }));
    expect(screen.getByTestId("stepper")).toHaveTextContent("etapa 2");
  });

  it("U-133: lista a pendencia da etapa em vez do aviso generico", async () => {
    renderizar("/triagem/triagem-1?etapa=3");
    expect(await screen.findByText("Adicionar foto geral e foto da etiqueta")).toBeInTheDocument();
    expect(screen.queryByText(/Complete todos os requisitos/)).not.toBeInTheDocument();
  });

  it("U-134: takt e tempo estimado nao sao mais constantes", async () => {
    renderizar("/triagem/triagem-1?etapa=4");
    // Sem item inspecionado nesta sessao e sem historico local, os campos ficam vazios ("---")
    // em vez dos antigos "0:42" e "08:15" fixos.
    expect(await screen.findByTestId("takt")).toHaveTextContent("---");
    expect(screen.getByTestId("estimado")).toHaveTextContent("---");
  });

  it("RB-100: concluir grava aprovadas, liberadas e os 2 grupos de reprovacao", async () => {
    retornoFotos.requisitosAtendidos = true;
    renderizar("/triagem/triagem-1?etapa=4");
    await userEvent.click(await screen.findByRole("button", { name: "aprovar 86" }));
    await userEvent.click(screen.getByRole("button", { name: "dois grupos" }));
    await userEvent.click(screen.getByRole("button", { name: /Aprovar parcial e liberar 86/ }));

    expect(concluirTriagem).toHaveBeenCalledWith(
      expect.objectContaining({
        triagemId: "triagem-1",
        aprovada: 86,
        liberada: 86,
        grupos: expect.arrayContaining([
          expect.objectContaining({
            quantidade: 6,
            motivo: "rachadura",
            foto_url: "https://x/1.jpg",
          }),
          expect.objectContaining({ quantidade: 8, motivo: "ziper" }),
        ]),
      })
    );

    await vi.waitFor(() => {
      expect(invokeFnXp).toHaveBeenCalledWith("grant-xp", {
        tipo: "triagem_aprovada",
        referencia_id: "triagem-1",
      });
    });

    retornoFotos.requisitosAtendidos = false;
  });

  it("F151: se as fotos nao gravarem, a triagem nao e concluida", async () => {
    retornoFotos.requisitosAtendidos = true;
    retornoFotos.fotos = [
      { id: "foto-1", url: "https://x/1.jpg", tipo: "geral", timestamp: new Date() },
    ];
    const salvar = vi.fn(async () => false);
    retornoFotos.salvarFotosTriagem = salvar;
    concluirTriagem.mockClear();
    renderizar("/triagem/triagem-1?etapa=4");
    await userEvent.click(await screen.findByRole("button", { name: "aprovar 86" }));
    await userEvent.click(screen.getByRole("button", { name: /Aprovar e liberar 86/ }));

    await vi.waitFor(() => expect(salvar).toHaveBeenCalledWith("triagem-1"));
    expect(concluirTriagem).not.toHaveBeenCalled();
    // A tela continua na etapa 4, com o botao livre para o operador tentar de novo.
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /Aprovar e liberar 86/ })).toBeEnabled()
    );

    retornoFotos.fotos = [];
    retornoFotos.salvarFotosTriagem = () => undefined;
    retornoFotos.requisitosAtendidos = false;
  });

  it("U-129: oferece retomar quando existe rascunho local", async () => {
    window.localStorage.setItem(
      chaveRascunho("triagem:triagem-1"),
      JSON.stringify({
        dados: { observacoes: "faltou etiqueta" },
        salvoEm: "2026-12-02T10:00:00.000Z",
        versao: 1,
      })
    );

    renderizar();

    expect(await screen.findByText("Há um preenchimento não enviado")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Começar de novo" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Retomar" }));
    expect(screen.queryByText("Há um preenchimento não enviado")).not.toBeInTheDocument();
  });

<<<<<<< HEAD
  it("F033: rota sem id nao acusa 'nao encontrada', pede para escolher na fila", async () => {
    rotaAtual.id = undefined;
    renderizar("/triagem");
    expect(await screen.findByText(/Escolha uma triagem na fila/i)).toBeInTheDocument();
    expect(screen.queryByText("Triagem não encontrada")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /fila de triagem/i })).toBeInTheDocument();
=======
  it("F150: clique repetido em concluir chama a RPC uma vez so", async () => {
    retornoFotos.requisitosAtendidos = true;
    let liberar: (() => void) | undefined;
    concluirTriagem.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          liberar = () => resolve({ resultado: "aprovado_parcial", evento: null });
        })
    );
    renderizar("/triagem/triagem-1?etapa=4");
    await userEvent.click(await screen.findByRole("button", { name: "aprovar 86" }));
    await userEvent.click(screen.getByRole("button", { name: "dois grupos" }));
    const concluir = screen.getByRole("button", { name: /Aprovar parcial e liberar 86/ });
    // Dois disparos antes do primeiro render de `submitting`: o segundo nao pode gravar de novo.
    concluir.click();
    concluir.click();

    await vi.waitFor(() => expect(concluirTriagem).toHaveBeenCalledTimes(1));
    expect(concluirTriagem).toHaveBeenCalledTimes(1);
    liberar?.();
    retornoFotos.requisitosAtendidos = false;
>>>>>>> 492ca8ae (fix(triagem): trava sincrona na conclusao evita laudo gravado duas vezes (F150))
  });
});
