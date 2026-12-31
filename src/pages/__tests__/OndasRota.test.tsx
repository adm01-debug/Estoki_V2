import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import OndasPage from "@/pages/Ondas";

const invokeFn = vi.fn();
const toastSuccess = vi.fn();
const toastInfo = vi.fn();
const toastError = vi.fn();

vi.mock("@/lib/edge/invoke", () => ({
  invokeFn: (...args: unknown[]) => invokeFn(...args),
  EdgeHttpError: class extends Error {},
  EdgeValidationError: class extends Error {},
}));
vi.mock("sonner", () => ({
  toast: {
    success: (...a: unknown[]) => toastSuccess(...a),
    info: (...a: unknown[]) => toastInfo(...a),
    error: (...a: unknown[]) => toastError(...a),
  },
}));
vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/layout/PageTransition", () => ({
  PageTransition: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/common/SEO", () => ({ SEO: () => null }));
vi.mock("@/components/charts/WMSModuleCharts", () => ({ OndasCharts: () => null }));
vi.mock("@/components/ondas/NovoOndaDialog", () => ({ NovoOndaDialog: () => null }));

const ondas = [
  {
    id: "onda-1",
    codigo: "ONDA-1",
    descricao: "Onda de teste",
    zona_alvo: "A",
    rota: null,
    status: "pendente",
    prioridade: "alta",
    data_criacao: "2026-12-08T10:00:00.000Z",
    total_tarefas: 3,
    tarefas_concluidas: 0,
  },
];

const tarefas = [
  { onda_id: "onda-1", status: "pendente" },
  { onda_id: "onda-1", status: "pendente" },
  { onda_id: "onda-1", status: "concluida" },
];

vi.mock("@/integrations/supabase/client", () => {
  const ondasChain: Record<string, unknown> = {};
  ondasChain.select = vi.fn(() => ondasChain);
  ondasChain.order = vi.fn(() => ondasChain);
  ondasChain.range = vi.fn(() => Promise.resolve({ data: ondas, error: null }));

  const tarefasChain: Record<string, unknown> = {};
  tarefasChain.select = vi.fn(() => tarefasChain);
  tarefasChain.not = vi.fn(() => tarefasChain);
  tarefasChain.is = vi.fn(() => tarefasChain);
  tarefasChain.in = vi.fn(() => tarefasChain);
  tarefasChain.eq = vi.fn(() => tarefasChain);
  tarefasChain.order = vi.fn(() => tarefasChain);
  tarefasChain.range = vi.fn(() => Promise.resolve({ data: tarefas, error: null }));

  return {
    supabase: {
      from: vi.fn((tabela: string) => (tabela === "ondas_separacao" ? ondasChain : tarefasChain)),
      rpc: vi.fn(() => Promise.resolve({ data: 0, error: null })),
    },
  };
});

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <OndasPage />
    </QueryClientProvider>
  );
}

describe("Ondas — planejar e otimizar rota", () => {
  beforeEach(async () => {
    invokeFn.mockReset();
    toastSuccess.mockReset();
    toastInfo.mockReset();
    toastError.mockReset();
    await i18n.changeLanguage("pt-BR");
  });

  it("planejar chama wave-planning e avisa quantas ondas nasceram", async () => {
    invokeFn.mockResolvedValueOnce({ success: true, ondas_criadas: 2, tarefas_alocadas: 7 });
    renderPage();

    // primeira volta: previa em memoria; segunda: grava de verdade
    await userEvent.click(await screen.findByRole("button", { name: /Planejar ondas/i }));
    await userEvent.click(await screen.findByRole("button", { name: /onda\(s\) . gravar/i }));

    await waitFor(() => expect(invokeFn).toHaveBeenCalledWith("wave-planning", expect.anything()));
    expect(toastSuccess).toHaveBeenCalledWith("2 onda(s) criada(s)", expect.anything());
  });

  it("sem tarefa pendente avisa em vez de comemorar onda criada", async () => {
    invokeFn.mockResolvedValueOnce({ success: true, ondas_criadas: 0, ondas: [] });
    renderPage();

    await userEvent.click(await screen.findByRole("button", { name: /Planejar ondas/i }));
    await userEvent.click(await screen.findByRole("button", { name: /onda\(s\) . gravar/i }));

    await waitFor(() => expect(toastInfo).toHaveBeenCalled());
    expect(toastSuccess).not.toHaveBeenCalled();
  });

  it("otimizar rota abre o dialogo com a sequencia devolvida pela funcao", async () => {
    invokeFn.mockResolvedValueOnce({
      success: true,
      resumo: "A-01-01 -> A-02-01",
      sem_endereco: 0,
      optimization: { improvement_pct: 12.5 },
      sequence: [
        { sequencia: 1, endereco: "A-01-01", quantidade: 2, sem_endereco: false },
        { sequencia: 2, endereco: "A-02-01", quantidade: 5, sem_endereco: false },
      ],
    });
    renderPage();

    await userEvent.click(await screen.findByRole("button", { name: /Otimizar rota/i }));

    await waitFor(() =>
      expect(invokeFn).toHaveBeenCalledWith("wave-optimize", { wave_id: "onda-1" })
    );
    expect(await screen.findByText("A-02-01")).toBeTruthy();
    expect(screen.getByText(/12.5% mais curta/i)).toBeTruthy();
  });

  it("erro da funcao vira toast de erro, sem abrir dialogo", async () => {
    invokeFn.mockRejectedValueOnce(new Error("boom"));
    renderPage();

    await userEvent.click(await screen.findByRole("button", { name: /Otimizar rota/i }));

    await waitFor(() => expect(toastError).toHaveBeenCalled());
    expect(screen.queryByText(/Rota otimizada/i)).toBeNull();
  });
});
