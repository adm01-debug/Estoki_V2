import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useRealtimeKPIs } from "./useRealtimeKPIs";
import { startOfDay } from "@/utils/date";
import { useFilialAtual } from "@/contexts/TenantContext";

export interface LiveOperationalData {
  // Picking
  pickingEmAndamento: number;
  pickingConcluidos: number;
  /** Nulo quando ainda não há evento no dia: a tela diz "Sem dado". */
  pickingAcuracidade: number | null;
  // Triagem
  triagensHoje: number;
  triagensAprovadas: number;
  /** Nulo quando ainda não há evento no dia: a tela diz "Sem dado". */
  taxaAprovacao: number | null;
  // Recebimento
  lotesAguardando: number;
  lotesConferidos: number;
  lotesDivergencia: number;
  // Tarefas
  tarefasPendentes: number;
  tarefasEmExecucao: number;
  tarefasConcluidas: number;
  // Posições
  posicaoOcupadas: number;
  posicaoLivres: number;
  taxaOcupacao: number;
  // Alertas
  alertasAtivos: number;
  alertasCriticos: number;
  // Atividade recente
  atividadeRecente: ActivityItem[];
}

export interface ActivityItem {
  id: string;
  tipo: "triagem" | "picking" | "recebimento" | "tarefa" | "alerta";
  descricao: string;
  timestamp: string;
  operador?: string;
}

const hojeLocal = () => {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${agora.getFullYear()}-${mes}-${dia}`;
};

/** Status de `public.tarefas`, como os tipos gerados declaram a coluna. */
type StatusTarefa = "pendente" | "em_andamento" | "concluida";

/** Contagem de tarefas por status, restrita a filial quando ela esta resolvida. */
const contarTarefas = (status: StatusTarefa, filialId: string | null) => {
  const consulta = supabase.from("tarefas").select("id", { count: "exact", head: true });
  return filialId
    ? consulta.eq("status", status).eq("warehouse_id", filialId)
    : consulta.eq("status", status);
};

// Tudo abaixo conta no servidor (head + count): baixar a tabela inteira e contar no
// cliente truncava silenciosamente em 1000 linhas.
/** Intervalo da varredura de contingencia do monitor operacional (F237). */
export function intervaloDoMonitoramento(opcoes: {
  conectado: boolean;
  abaOculta: boolean;
}): number | false {
  if (opcoes.abaOculta) return false;
  return opcoes.conectado ? 120_000 : 30_000;
}

export function useOperationalLive() {
  const realtimeStatus = useRealtimeKPIs({ showToasts: false });
  const filialAtual = useFilialAtual();

  const { data, isLoading, error, refetch } = useQuery({
    // A filial entra na chave: sem isso a troca serve o cache da filial anterior.
    queryKey: ["operational-live", hojeLocal(), filialAtual],
    queryFn: async (): Promise<LiveOperationalData> => {
      const inicioDoDia = startOfDay(new Date()).toISOString();

      const responses = await Promise.all([
        // Picking de hoje
        supabase
          .from("eventos_picking")
          .select("id", { count: "exact", head: true })
          .gte("data_inicio", inicioDoDia)
          .is("data_fim", null),
        supabase
          .from("eventos_picking")
          .select("id", { count: "exact", head: true })
          .gte("data_inicio", inicioDoDia)
          .not("data_fim", "is", null),
        supabase
          .from("eventos_picking")
          .select("id", { count: "exact", head: true })
          .gte("data_inicio", inicioDoDia)
          .not("data_fim", "is", null)
          .eq("correto", true),
        // Triagem de hoje
        supabase
          .from("eventos_triagem")
          .select("id", { count: "exact", head: true })
          .gte("data_inicio", inicioDoDia),
        supabase
          .from("eventos_triagem")
          .select("id", { count: "exact", head: true })
          .gte("data_inicio", inicioDoDia)
          .eq("resultado", "aprovado"),
        // Lotes por status. E314: `eh_teste=false` deixa o lote de prova (CONF-*) fora do KPI — a
        // policy de SELECT de `lotes` nao filtra por isso.
        supabase
          .from("lotes")
          .select("id", { count: "exact", head: true })
          .eq("status", "aguardando")
          .eq("eh_teste", false),
        supabase
          .from("lotes")
          .select("id", { count: "exact", head: true })
          .eq("status", "conferido")
          .eq("eh_teste", false),
        supabase
          .from("lotes")
          .select("id", { count: "exact", head: true })
          .eq("status", "divergencia")
          .eq("eh_teste", false),
        // Tarefas por status, na filial atual (sem filial resolvida conta todas, como antes).
        // ATENCAO: so `tarefas` entrou nesta PR. Os contadores de lotes e posicoes_estoque
        // acima continuam somando todas as filiais (etapas seguintes do mesmo cluster).
        contarTarefas("pendente", filialAtual),
        contarTarefas("em_andamento", filialAtual),
        contarTarefas("concluida", filialAtual),
        // Posicoes
        supabase.from("posicoes_estoque").select("id", { count: "exact", head: true }),
        supabase
          .from("posicoes_estoque")
          .select("id", { count: "exact", head: true })
          .eq("status", "ocupado"),
        supabase
          .from("posicoes_estoque")
          .select("id", { count: "exact", head: true })
          .eq("status", "livre"),
        // Alertas ativos
        supabase
          .from("alertas_historico")
          .select("id", { count: "exact", head: true })
          .eq("status", "ativo"),
        supabase
          .from("alertas_historico")
          .select("id", { count: "exact", head: true })
          .eq("status", "ativo")
          .eq("severidade", "critico"),
        // Atividade recente
        supabase
          .from("eventos_triagem")
          .select("id, resultado, data_fim, operador_id")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("eventos_picking")
          .select("id, correto, data_fim, operador_id")
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      const falha = responses.find((r) => r.error);
      if (falha && falha.error) throw new Error(falha.error.message);

      const [
        pickingEmAndamentoRes,
        pickingConcluidosRes,
        pickingCorretosRes,
        triagensHojeRes,
        triagensAprovadasRes,
        lotesAguardandoRes,
        lotesConferidosRes,
        lotesDivergenciaRes,
        tarefasPendentesRes,
        tarefasEmExecucaoRes,
        tarefasConcluidasRes,
        totalPosicoesRes,
        posicoesOcupadasRes,
        posicoesLivresRes,
        alertasAtivosRes,
        alertasCriticosRes,
        atividadeTriagemRes,
        atividadePickingRes,
      ] = responses;

      const pickingEmAndamento = pickingEmAndamentoRes.count ?? 0;
      const pickingConcluidos = pickingConcluidosRes.count ?? 0;
      const pickingCorretos = pickingCorretosRes.count ?? 0;
      const pickingAcuracidade =
        pickingConcluidos > 0 ? (pickingCorretos / pickingConcluidos) * 100 : null;

      const triagensHoje = triagensHojeRes.count ?? 0;
      const triagensAprovadas = triagensAprovadasRes.count ?? 0;
      const taxaAprovacao = triagensHoje > 0 ? (triagensAprovadas / triagensHoje) * 100 : null;

      const lotesAguardando = lotesAguardandoRes.count ?? 0;
      const lotesConferidos = lotesConferidosRes.count ?? 0;
      const lotesDivergencia = lotesDivergenciaRes.count ?? 0;

      const tarefasPendentes = tarefasPendentesRes.count ?? 0;
      const tarefasEmExecucao = tarefasEmExecucaoRes.count ?? 0;
      const tarefasConcluidas = tarefasConcluidasRes.count ?? 0;

      const posicaoOcupadas = posicoesOcupadasRes.count ?? 0;
      const posicaoLivres = posicoesLivresRes.count ?? 0;
      const totalPosicoes = totalPosicoesRes.count ?? 0;
      const taxaOcupacao = totalPosicoes > 0 ? (posicaoOcupadas / totalPosicoes) * 100 : 0;

      const alertasAtivos = alertasAtivosRes.count ?? 0;
      const alertasCriticos = alertasCriticosRes.count ?? 0;

      // Build activity feed
      const atividadeRecente: ActivityItem[] = [
        ...(atividadeTriagemRes.data || []).map((t) => ({
          id: t.id,
          tipo: "triagem" as const,
          descricao: `Triagem ${t.resultado === "aprovado" ? "aprovada ✓" : t.resultado === "reprovado" ? "reprovada ✗" : "em andamento"}`,
          timestamp: t.data_fim || new Date().toISOString(),
          operador: t.operador_id?.slice(0, 8),
        })),
        ...(atividadePickingRes.data || []).map((p) => ({
          id: p.id,
          tipo: "picking" as const,
          descricao: `Picking ${p.correto ? "correto ✓" : "com erro ✗"}`,
          timestamp: p.data_fim || new Date().toISOString(),
          operador: p.operador_id?.slice(0, 8),
        })),
      ]
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 10);

      return {
        pickingEmAndamento,
        pickingConcluidos,
        pickingAcuracidade,
        triagensHoje,
        triagensAprovadas,
        taxaAprovacao,
        lotesAguardando,
        lotesConferidos,
        lotesDivergencia,
        tarefasPendentes,
        tarefasEmExecucao,
        tarefasConcluidas,
        posicaoOcupadas,
        posicaoLivres,
        taxaOcupacao,
        alertasAtivos,
        alertasCriticos,
        atividadeRecente,
      };
    },
    // F237: a varredura sao 18 contadores por rodada. Aba oculta nao consulta (ninguem esta
    // vendo o numero) e, com o realtime conectado, o polling vira rede de seguranca de 2 min.
    refetchInterval: () =>
      intervaloDoMonitoramento({
        conectado: realtimeStatus.isConnected,
        abaOculta: typeof document !== "undefined" && document.hidden,
      }),
  });

  return {
    data: data ?? null,
    isLoading,
    error,
    refetch,
    realtimeStatus,
  };
}
