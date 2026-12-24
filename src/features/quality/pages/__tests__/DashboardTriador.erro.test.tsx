import { act, render, screen, waitFor } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import "@testing-library/jest-dom";

// E-137: o painel do triador engolia o erro de leitura e mostrava zeros como se fossem
// dados reais ("0 triagens hoje", historico vazio) sem avisar o operador.

// Referencias ESTAVEIS entre renders: o efeito de carga depende destes callbacks, e um
// vi.fn() novo a cada render faria o efeito rodar em loop (no app vem do cache do hook).
const { listeners, erroSupabase, getMetricasDiariasStub, refetchStub } = vi.hoisted(() => ({
  listeners: [] as ((status: string) => void)[],
  erroSupabase: { value: null as null | { message: string } },
  getMetricasDiariasStub: vi.fn(async () => [] as { data: string; triagens: number }[]),
  refetchStub: vi.fn(),
}));

function cadeia() {
  const resultado = Promise.resolve({ data: null, error: erroSupabase.value });
  const no: Record<string, unknown> = {};
  for (const metodo of ["select", "eq", "not", "order", "limit", "gte", "lt"]) {
    no[metodo] = vi.fn(() => no);
  }
  no.then = resultado.then.bind(resultado);
  return no;
}

// Sem i18n bootada no teste, `t` devolve a propria chave: o aviso de reconexao e
// identificado pela chave, nao pelo texto de nenhum idioma.
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (k: string) => k, i18n: { language: "pt-BR" } }),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: vi.fn(() => cadeia()),
    channel: vi.fn(() => ({
      on: vi.fn(() => ({
        subscribe: (cb: (status: string) => void) => {
          listeners.push(cb);
          return { unsubscribe: vi.fn() };
        },
      })),
    })),
    removeChannel: vi.fn(),
  },
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "operador-1", user_metadata: { nome: "Ana" } } }),
}));

vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

// recharts mede o container com ResizeObserver, que o jsdom nao implementa.
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

vi.mock("framer-motion", () => ({
  motion: { div: ({ children }: { children?: React.ReactNode }) => <div>{children}</div> },
}));

vi.mock("@/hooks/useGamificacao", () => ({
  useGamificacao: () => ({ perfil: { nivel: 1, xp_total: 0 }, isLoading: false }),
}));
vi.mock("@/hooks/useConquistas", () => ({
  useConquistas: () => ({ desbloqueados: [], loading: false }),
}));
vi.mock("@/hooks/useDesafiosDiarios", () => ({
  useDesafiosDiarios: () => ({ desafios: [], loading: false, coletarRecompensa: vi.fn() }),
}));
vi.mock("@/hooks/useStreaks", () => ({
  useStreaks: () => ({ streakAtual: 0, loading: false, streakMaximo: 0, historico: [] }),
}));
vi.mock("@/hooks/useRanking", () => ({
  useRanking: () => ({ ranking: [], minhaposicao: null, loading: false, periodo: "semana" }),
}));
vi.mock("@/hooks/useProdutividade", () => ({
  useProdutividade: () => ({
    metricas: [],
    loading: false,
    getMetricasDiarias: getMetricasDiariasStub,
    refetch: refetchStub,
  }),
}));

import DashboardTriadorPage from "../DashboardTriador";

describe("DashboardTriador (E-137)", () => {
  beforeEach(() => {
    listeners.length = 0;
    erroSupabase.value = null;
  });

  it("avisa quando as leituras de atividade falham", async () => {
    erroSupabase.value = { message: "permission denied" };
    render(
      <MemoryRouter>
        <DashboardTriadorPage />
      </MemoryRouter>
    );
    // Qualquer uma das leituras pode falhar primeiro; o importante e que o operador veja o aviso.
    expect(
      await screen.findByText(/Nao foi possivel (carregar as ultimas triagens|contar as triagens)/i)
    ).toBeInTheDocument();
  });

  it("avisa quando a atualizacao automatica nao conecta", async () => {
    render(
      <MemoryRouter>
        <DashboardTriadorPage />
      </MemoryRouter>
    );
    expect(await screen.findByText(/triador.realtime.desconectado/i)).toBeInTheDocument();
  });

  it("some o aviso quando o canal realtime assina", async () => {
    render(
      <MemoryRouter>
        <DashboardTriadorPage />
      </MemoryRouter>
    );
    await screen.findByText(/triador.realtime.desconectado/i);
    // F241: o canal so abre com o tenant resolvido; o mock nao devolve tenant,
    // entao ele fica pendente. Avisar e o comportamento correto nessa janela.
    // Com tenant, o subscribe dispara e o aviso precisa sair.
    await waitFor(() => expect(listeners.length).toBeGreaterThan(0), { timeout: 2000 });
    act(() => {
      [...listeners].forEach((cb) => cb("SUBSCRIBED"));
    });
    await waitFor(
      () => expect(screen.queryByText(/triador.realtime.desconectado/i)).not.toBeInTheDocument(),
      { timeout: 2000 }
    );
  });
});
