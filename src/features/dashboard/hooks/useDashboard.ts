import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/utils/logger";
import { performanceService } from "@/utils/performance";
import { startOfDay } from "@/utils/date";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { useFilialAtual } from "@/contexts/TenantContext";

export interface DashboardKPIs {
  totalPosicoes: number;
  posicoesOcupadas: number;
  taxaOcupacao: number;
  itensParados30dias: number;
  /** Peso (kg) dos itens parados: `produtos` so guarda peso, nao preco (F192). */
  pesoParadoKg: number;
  giroMedio: number;
  entradasHoje: number;
  saidasHoje: number;
  triagensHoje: number;
  triagensPendentes: number;
}

export interface OcupacaoPP {
  nome: string;
  ocupado: number;
  total: number;
  percentual: number;
}

export interface DistribuicaoStatus {
  name: string;
  value: number;
  color: string;
}

export interface Movimentacao7Dias {
  dia: string;
  entradas: number;
  saidas: number;
}

export interface ItemParado {
  id: string;
  sku: string;
  descricao: string;
  posicao: string;
  diasParado: number;
  quantidade: number;
  valor: number;
}

interface PostgrestCountResponse {
  count: number | null;
  error: any;
}

// F194: eventos de rastreamento que representam material entrando e saindo do armazem.
// Usado na serie de 7 dias do dashboard — antes ela lia `metricas_dashboard`, tabela que
// nenhum codigo escreve.
const TIPOS_ENTRADA = [
  // Valores que existem no enum `tipo_evento_rastreamento` (medido em producao: 14 rotulos).
  // Os nomes que nao estao no enum fazem o PostgREST devolver 22P02 e derrubar a consulta.
  "recebimento_nf",
  "devolucao",
] as const;

const TIPOS_SAIDA = [
  // Saida definitiva do armazem. `separacao`/`carregamento`/`conferencia_expedicao` sao etapas
  // intermediarias do mesmo material — somar todas multiplicaria a mesma saida.
  "saida_transporte",
  "perda_confirmada",
] as const;

/**
 * Data no formato aceito por colunas DATE, no fuso LOCAL do usuario.
 * `toISOString()` usa UTC e devolveria o dia seguinte a partir das 21h (BRT).
 */
function formatDataLocal(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
}

async function getCount(query: PromiseLike<PostgrestCountResponse>): Promise<number> {
  try {
    const { count, error } = await query;
    if (error) {
      logger.error("Error in getCount", error);
      return 0;
    }
    return count ?? 0;
  } catch (error) {
    logger.error("Unexpected error in getCount", error);
    return 0;
  }
}

export const useDashboard = () => {
  const queryClient = useQueryClient();
  // E467: sem o filtro, o dashboard de quem opera uma filial somava o estoque de todas as
  // outras. A RLS nao resolve — ela libera tudo para admin.
  const filialAtual = useFilialAtual();

  const {
    data,
    isLoading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: ["dashboard-stats", filialAtual ?? "todas"],
    queryFn: async () => {
      const startTime = performance.now();
      try {
        // `eventos_triagem` e `rastreamento_historico` nao tem filial: ela vem do lote.
        const filtrarFilial = <T extends { eq: (coluna: string, valor: string) => T }>(
          consulta: T,
          relacao = "warehouse_id"
        ): T => {
          if (!filialAtual) return consulta;
          const coluna = relacao === "lotes!inner(warehouse_id)" ? "lotes.warehouse_id" : relacao;
          return consulta.eq(coluna, filialAtual) as T;
        };
        const inicioDoDia = startOfDay(new Date());
        const inicioDoDiaISO = inicioDoDia.toISOString();
        const hoje = formatDataLocal(inicioDoDia);

        const [totalPosicoes, posicoesOcupadas, triagensHoje, triagensPendentes, giroData] =
          await Promise.all([
            getCount(
              filtrarFilial(
                supabase.from("posicoes_estoque").select("id", { count: "exact", head: true })
              )
            ),
            getCount(
              filtrarFilial(
                supabase
                  .from("posicoes_estoque")
                  .select("id", { count: "exact", head: true })
                  .eq("status", "ocupado")
              )
            ),
            getCount(
              filtrarFilial(
                supabase
                  .from("eventos_triagem")
                  .select("id", { count: "exact", head: true })
                  .gte("created_at", inicioDoDiaISO),
                "lotes!inner(warehouse_id)"
              )
            ),
            getCount(
              filtrarFilial(
                supabase
                  .from("eventos_triagem")
                  .select("id", { count: "exact", head: true })
                  .is("resultado", null),
                "lotes!inner(warehouse_id)"
              )
            ),
            getCount(
              filtrarFilial(
                supabase
                  .from("lotes")
                  .select("id", { count: "exact", head: true })
                  .eq("status", "recebido")
                  .gte("data_recebimento", hoje)
              )
            ),
            getCount(
              filtrarFilial(
                supabase
                  .from("lotes")
                  .select("id", { count: "exact", head: true })
                  .eq("status", "conferido")
                  .gte("data_conferencia", inicioDoDiaISO)
              )
            ),
            // F191: `.limit(1)` devolvia 1 linha (ou 0), entao "giro medio" era sempre 0 ou
            // 1/posicoes. O giro e o total de movimentacoes em 30 dias por posicao: COUNT exato
            // sem trazer linhas (`head: true`).
            getCount(
              filtrarFilial(
                supabase
                  .from("rastreamento_historico")
                  .select("id", { count: "exact", head: true })
                  .gte("created_at", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()),
                "lotes!inner(warehouse_id)"
              )
            ),
          ]);

        const taxaOcupacao =
          totalPosicoes > 0 ? Math.round((posicoesOcupadas / totalPosicoes) * 100) : 0;

        // F193: `entradasHoje`/`saidasHoje` vinham do indice do destructuring de uma consulta que
        // nao existia (sempre `undefined`). A entrada/saida do dia sai dos eventos de
        // rastreamento, os mesmos que alimentam o grafico de 7 dias (F194).
        // Paginado, nao `.limit(500)`: entradas/saidas do dia sao SOMA dos eventos — um
        // subconjunto arbitrario mostrava KPI menor que o real em dia movimentado.
        const { linhas: eventosHoje } = await buscarPaginado<{
          tipo_evento: string;
          quantidade: number | null;
        }>((de, ate) =>
          supabase
            .from("rastreamento_historico")
            .select("tipo_evento, quantidade, lotes!inner(warehouse_id)")
            .gte("data_evento", inicioDoDiaISO)
            .in("tipo_evento", [...TIPOS_ENTRADA, ...TIPOS_SAIDA])
            .eq("lotes.warehouse_id", filialAtual ?? "")
            .order("id")
            .range(de, ate)
        );
        const entradasHojeCalc = eventosHoje
          .filter((e) => (TIPOS_ENTRADA as readonly string[]).includes(e.tipo_evento))
          .reduce((acc, e) => acc + (e.quantidade ?? 0), 0);
        const saidasHojeCalc = eventosHoje
          .filter((e) => (TIPOS_SAIDA as readonly string[]).includes(e.tipo_evento))
          .reduce((acc, e) => acc + (e.quantidade ?? 0), 0);

        // F343: os graficos e o estoque parado vinham de paginas de dados (`.limit(2000)` sem
        // ORDER BY e `.limit(50)`), entao divergiam do KPI por COUNT e "Itens Parados" saturava
        // em 50. A agregacao agora e feita no banco por public.dashboard_agregados.
        const { data: agregadosBrutos, error: erroAgregados } = await supabase.rpc(
          "dashboard_agregados" as never,
          {
            p_limite_porta_palete: 50,
            p_limite_itens_parados: 500,
            p_filial: filialAtual,
          } as never
        );
        if (erroAgregados) throw erroAgregados;
        const agregados = (agregadosBrutos ?? {}) as {
          ocupacao_porta_palete?: Array<{
            nome: string;
            total: number;
            ocupado: number;
            percentual: number;
          }>;
          distribuicao_status?: Array<{ name: string; value: number }>;
          itens_parados_total?: number;
          valor_parado_total?: number;
          itens_parados?: ItemParado[];
        };

        const ocupacaoPP: OcupacaoPP[] = (agregados.ocupacao_porta_palete ?? []).map((pp) => ({
          nome: pp.nome,
          total: Number(pp.total),
          ocupado: Number(pp.ocupado),
          percentual: Number(pp.percentual),
        }));

        const statusColors: Record<string, string> = {
          livre: "#22c55e",
          ocupado: "#3b82f6",
          bloqueado: "#ef4444",
          reservado: "#f59e0b",
          manutencao: "#8b5cf6",
        };
        const distribuicaoStatus: DistribuicaoStatus[] = (agregados.distribuicao_status ?? []).map(
          (d) => ({
            name: d.name.charAt(0).toUpperCase() + d.name.slice(1),
            value: Number(d.value),
            color: statusColors[d.name] || "#6b7280",
          })
        );

        const seteDiasAtras = new Date();
        seteDiasAtras.setDate(seteDiasAtras.getDate() - 7);
        // F194: `metricas_dashboard` nunca teve quem escrevesse nela (nenhuma edge, nenhum
        // import, nenhum RPC) — o grafico de 7 dias mostrava zero em producao. A serie passa a
        // sair dos eventos de rastreamento reais, que sao o registro de toda entrada e saida.
        const { linhas: eventosRastreamento } = await buscarPaginado<{
          data_evento: string;
          tipo_evento: string;
          quantidade: number | null;
        }>((de, ate) =>
          supabase
            .from("rastreamento_historico")
            .select("data_evento, tipo_evento, quantidade, lotes!inner(warehouse_id)")
            .gte("data_evento", seteDiasAtras.toISOString())
            .in("tipo_evento", [...TIPOS_ENTRADA, ...TIPOS_SAIDA])
            .eq("lotes.warehouse_id", filialAtual ?? "")
            .order("id")
            .range(de, ate)
        );

        const movimentacoes7dias: Movimentacao7Dias[] = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const dataStr = formatDataLocal(d);
          const diaLabel = d.toLocaleDateString("pt-BR", { weekday: "short" });
          const doDia = (eventosRastreamento ?? []).filter(
            (evento) => formatDataLocal(new Date(evento.data_evento)) === dataStr
          );
          const soma = (tipos: readonly string[]) =>
            doDia
              .filter((evento) => tipos.includes(evento.tipo_evento))
              .reduce((acc, evento) => acc + (evento.quantidade ?? 0), 0);
          movimentacoes7dias.push({
            dia: diaLabel,
            entradas: soma(TIPOS_ENTRADA),
            saidas: soma(TIPOS_SAIDA),
          });
        }

        const itensParados: ItemParado[] = agregados.itens_parados ?? [];

        const totalMovimentacoes = giroData;
        const giroMedio =
          totalPosicoes > 0 ? Number((totalMovimentacoes / totalPosicoes).toFixed(2)) : 0;

        const kpis: DashboardKPIs = {
          totalPosicoes,
          posicoesOcupadas,
          taxaOcupacao,
          // Total exato vindo do banco: `itensParados` e so a primeira pagina da lista.
          itensParados30dias: Number(agregados.itens_parados_total ?? 0),
          // F192: o agregado soma quantidade x peso_unitario — quilos, nao reais.
          pesoParadoKg: Number(agregados.valor_parado_total ?? 0),
          giroMedio,
          entradasHoje: entradasHojeCalc,
          saidasHoje: saidasHojeCalc,
          triagensHoje,
          triagensPendentes,
        };

        performanceService.track("dashboard-stats", performance.now() - startTime);
        return { kpis, ocupacaoPP, distribuicaoStatus, movimentacoes7dias, itensParados };
      } catch (err) {
        performanceService.track("dashboard-stats", performance.now() - startTime, true);
        throw err;
      }
    },
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
    refetchOnWindowFocus: false,
  });

  return {
    kpis: data?.kpis ?? null,
    ocupacaoPP: data?.ocupacaoPP ?? [],
    distribuicaoStatus: data?.distribuicaoStatus ?? [],
    movimentacoes7dias: data?.movimentacoes7dias ?? [],
    itensParados: data?.itensParados ?? [],
    loading: isLoading,
    error: queryError?.message ?? null,
    refetch,
  };
};
