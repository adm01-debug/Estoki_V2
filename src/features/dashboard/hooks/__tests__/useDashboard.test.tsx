import { renderHook, waitFor } from "@testing-library/react";
import { useDashboard } from "../useDashboard";
import { vi, describe, it, expect, beforeEach } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import React from "react";

// Registra os filtros de data enviados ao Supabase (E-152)
type GteCall = { table: string; column: string; value: string };
type EqCall = { table: string; column: string };
const eqCalls = vi.hoisted(() => [] as EqCall[]);

const gteCalls = vi.hoisted(() => [] as GteCall[]);

// E467: filial escolhida no cabecalho; `null` = todas.
const filialAtual = vi.hoisted(() => ({ valor: null as string | null }));
vi.mock("@/contexts/TenantContext", () => ({
  useFilialAtual: () => filialAtual.valor,
}));

// Mocking Supabase: encadeavel e "thenable", para capturar os filtros aplicados
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: vi.fn((table: string) => {
      const dataPorTabela: Record<string, unknown[]> = {
        rastreamento_historico: [
          { data_evento: new Date().toISOString(), tipo_evento: "recebimento_nf", quantidade: 4 },
          { data_evento: new Date().toISOString(), tipo_evento: "saida_transporte", quantidade: 2 },
          { data_evento: new Date().toISOString(), tipo_evento: "triagem", quantidade: 99 },
        ],
      };
      const result = { data: dataPorTabela[table] ?? [], count: 10, error: null };
      const builder: Record<string, unknown> = {};
      const self = () => builder;
      builder.select = vi.fn(self);
      builder.eq = vi.fn((column: string) => {
        eqCalls.push({ table, column });
        return builder;
      });
      builder.is = vi.fn(self);
      builder.order = vi.fn(self);
      builder.limit = vi.fn(self);
      builder.in = vi.fn(self);
      // F068: leitura paginada de rastreamento_historico usa .order().range()
      builder.range = vi.fn(self);
      builder.gte = vi.fn((column: string, value: string) => {
        gteCalls.push({ table, column, value });
        return builder;
      });
      builder.then = (
        onFulfilled: (value: unknown) => unknown,
        onRejected?: (reason: unknown) => unknown
      ) => Promise.resolve(result).then(onFulfilled, onRejected);
      return builder;
    }),
    // F343: ocupacao e estoque parado vem da RPC dashboard_agregados.
    rpc: vi.fn(() =>
      Promise.resolve({
        data: {
          ocupacao_porta_palete: [{ nome: "PP-1", total: 10, ocupado: 6, percentual: 60 }],
          distribuicao_status: [{ name: "ocupado", value: 6 }],
          itens_parados_total: 120,
          valor_parado_total: 1800,
          itens_parados: [],
        },
        error: null,
      })
    ),
  },
}));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

describe("useDashboard hook", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
    gteCalls.length = 0;
  });

  it("should fetch and return dashboard metrics", async () => {
    const { result } = renderHook(() => useDashboard(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.kpis).toBeDefined();
    expect(result.current.ocupacaoPP).toBeInstanceOf(Array);
    expect(result.current.movimentacoes7dias).toBeInstanceOf(Array);
  });

  it("monta a serie de 7 dias com os eventos reais de rastreamento (F194)", async () => {
    const { result } = renderHook(() => useDashboard(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    const tabelas = vi.mocked(supabase.from).mock.calls.map(([tabela]) => tabela);
    // `metricas_dashboard` nao tem escritor em nenhum codigo do sistema: a serie ficava zerada.
    expect(tabelas).not.toContain("metricas_dashboard");
    expect(tabelas).toContain("rastreamento_historico");

    const serie = result.current.movimentacoes7dias;
    expect(serie).toHaveLength(7);
    // Hoje: 4 entradas (`recebimento_nf`) e 2 saidas (`saida_transporte`); o evento de outro
    // tipo (`triagem`, 99) nao entra em nenhuma das duas somas.
    expect(serie[6]).toMatchObject({ entradas: 4, saidas: 2 });
  });

  it("filtra entradas, saidas e triagens pelo inicio do dia local", async () => {
    const { result } = renderHook(() => useDashboard(), { wrapper });

    await waitFor(() => expect(gteCalls.length).toBeGreaterThanOrEqual(3));
    await waitFor(() => expect(result.current.loading).toBe(false));

    const inicioDoDia = new Date();
    inicioDoDia.setHours(0, 0, 0, 0);
    const esperadoISO = inicioDoDia.toISOString();
    const esperadaDataLocal = [
      inicioDoDia.getFullYear(),
      String(inicioDoDia.getMonth() + 1).padStart(2, "0"),
      String(inicioDoDia.getDate()).padStart(2, "0"),
    ].join("-");

    expect(gteCalls).toContainEqual({
      table: "eventos_triagem",
      column: "created_at",
      value: esperadoISO,
    });
    expect(gteCalls).toContainEqual({
      table: "lotes",
      column: "data_recebimento",
      value: esperadaDataLocal,
    });
    expect(gteCalls).toContainEqual({
      table: "lotes",
      column: "data_conferencia",
      value: esperadoISO,
    });
  });

  it("usa o total exato da RPC em itensParados30dias em vez do tamanho da lista (F343)", async () => {
    const { result } = renderHook(() => useDashboard(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));

    // A RPC devolve 120 itens parados e uma pagina de 0 linhas; o KPI antigo lia
    // `itensParados.length` e reportaria 0.
    expect(result.current.kpis?.itensParados30dias).toBe(120);
    expect(result.current.kpis?.pesoParadoKg).toBe(1800);
    expect(result.current.ocupacaoPP).toEqual([
      { nome: "PP-1", total: 10, ocupado: 6, percentual: 60 },
    ]);
  });

  it("calcula o giro medio pelo COUNT exato de movimentacoes, nao por .limit(1) (F191)", async () => {
    const { result } = renderHook(() => useDashboard(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    const chamada = vi
      .mocked(supabase.from)
      .mock.calls.filter(([tabela]) => tabela === "rastreamento_historico");
    expect(chamada.length).toBeGreaterThan(0);
    // O mock devolve count 10 para toda tabela; posicoes totais = 10 -> giro = 1.
    expect(result.current.kpis?.giroMedio).toBe(1);
  });

  it("nao pagina posicoes_estoque nem estoque_posicao no cliente (F343)", async () => {
    const { result } = renderHook(() => useDashboard(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    const tabelas = vi.mocked(supabase.from).mock.calls.map(([tabela]) => tabela);
    // posicoes_estoque continua sendo consultada, mas so para o COUNT (`head: true`);
    // estoque_posicao sai do caminho de calculo por completo.
    expect(tabelas).not.toContain("estoque_posicao");
    expect(tabelas.filter((t) => t === "posicoes_estoque")).toHaveLength(2);
    expect(supabase.rpc).toHaveBeenCalledWith(
      "dashboard_agregados",
      expect.objectContaining({ p_limite_porta_palete: 50 })
    );
  });

  it("filtra por filial quando uma filial esta escolhida (E467)", async () => {
    filialAtual.valor = "11111111-1111-1111-1111-111111111111";
    eqCalls.length = 0;
    try {
      const { result } = renderHook(() => useDashboard(), { wrapper });
      await waitFor(() => expect(result.current.loading).toBe(false));

      const filiais = eqCalls.filter((c) => c.column === "warehouse_id");
      // posicoes_estoque (2 COUNTs) e lotes (2 COUNTs) filtram pela propria coluna.
      expect(filiais.map((c) => c.table).sort()).toEqual([
        "lotes",
        "lotes",
        "posicoes_estoque",
        "posicoes_estoque",
      ]);
      // eventos_triagem e rastreamento_historico nao tem filial: ela vem do lote.
      const porLote = eqCalls.filter((c) => c.column === "lotes.warehouse_id");
      expect(porLote.map((c) => c.table).sort()).toEqual([
        "eventos_triagem",
        "eventos_triagem",
        "rastreamento_historico",
        "rastreamento_historico",
        "rastreamento_historico",
      ]);
    } finally {
      filialAtual.valor = null;
    }
  });
});
