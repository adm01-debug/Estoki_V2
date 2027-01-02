import { render, screen, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { beforeEach, describe, expect, it, vi } from "vitest";
import DashboardOperacional from "../OperationalMonitorPage";

const estado = vi.hoisted(() => ({
  indicadores: {} as { pickingAcuracidade: number | null; taxaAprovacao: number | null },
}));

vi.mock("@/features/analytics/hooks/useOperationalLive", () => ({
  useOperationalLive: () => ({
    data: {
      pickingEmAndamento: 0,
      pickingConcluidos: 0,
      triagensHoje: 0,
      triagensAprovadas: 0,
      lotesAguardando: 0,
      lotesConferidos: 0,
      lotesDivergencia: 0,
      tarefasPendentes: 0,
      tarefasEmExecucao: 0,
      tarefasConcluidas: 0,
      posicaoOcupadas: 41,
      posicaoLivres: 59,
      taxaOcupacao: 41,
      alertasAtivos: 0,
      alertasCriticos: 0,
      atividadeRecente: [],
      ...estado.indicadores,
    },
    isLoading: false,
    error: null,
    refetch: vi.fn(),
    realtimeStatus: { isConnected: true, lastUpdate: null, updatesCount: 0 },
  }),
}));

const abre = () =>
  render(
    <HelmetProvider>
      <DashboardOperacional />
    </HelmetProvider>
  );

const anel = (nome: string) => within(screen.getByText(nome).parentElement as HTMLElement);

describe("Monitor operacional: indicador só aparece com dado (E415)", () => {
  beforeEach(() => {
    estado.indicadores = { pickingAcuracidade: null, taxaAprovacao: null };
  });

  it("sem evento no dia, Picking e Triagem dizem Sem dado e nunca 100%", () => {
    abre();

    expect(anel("Picking").getByText("Sem dado")).toBeInTheDocument();
    expect(anel("Triagem").getByText("Sem dado")).toBeInTheDocument();
    expect(anel("Ocupação").getByText("41%")).toBeInTheDocument();
    expect(screen.queryByText("100%")).not.toBeInTheDocument();
  });

  it("com evento no dia, mostra a conta de verdade, inclusive zero", () => {
    estado.indicadores = { pickingAcuracidade: 75, taxaAprovacao: 0 };
    abre();

    expect(anel("Picking").getByText("75%")).toBeInTheDocument();
    expect(anel("Triagem").getByText("0%")).toBeInTheDocument();
    expect(screen.queryByText("Sem dado")).not.toBeInTheDocument();
  });
});
