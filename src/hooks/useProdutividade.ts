import { useToast } from "@/hooks/use-toast";
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Operador {
  id: string;
  nome: string;
  email: string;
  role: string;
}

export interface MetricaOperador {
  operadorId: string;
  operadorNome: string;
  triagensRealizadas: number;
  tempoMedioTriagem: number; // em minutos
  aprovacaoMedia: number; // percentual
  tarefasConcluidas: number;
  xpTotal: number;
  nivel: number;
}

interface TriagemAgregada {
  data_inicio: string | null;
  data_fim: string | null;
  resultado: string | null;
}

export interface MetricaDiaria {
  data: string;
  triagens: number;
  tarefas: number;
  tempoMedio: number;
}

export function useProdutividade() {
  const [operadores, setOperadores] = useState<Operador[]>([]);
  const [metricas, setMetricas] = useState<MetricaOperador[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOperadores = useCallback(async () => {
    try {
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("id, nome, email")
        .limit(500);

      if (profilesError) throw profilesError;

      // Fetch roles separately
      const { data: roles } = await supabase.from("user_roles").select("user_id, role").limit(500);

      const rolesMap = new Map((roles || []).map((r) => [r.user_id, r.role]));

      const ops = (profiles || []).map((p) => ({
        id: p.id,
        nome: p.nome || p.email || "Sem nome",
        email: p.email || "",
        role: rolesMap.get(p.id) || "operador",
      }));

      setOperadores(ops);
      return ops;
    } catch (err) {
      if (import.meta.env.DEV) console.error("Erro ao buscar operadores:", err);
      return [];
    }
  }, []);

  const fetchMetricas = useCallback(
    async (periodo: "hoje" | "semana" | "mes" = "mes") => {
      try {
        setLoading(true);
        setError(null);

        const ops = await fetchOperadores();

        // Calcular data de início do período
        const agora = new Date();
        const dataInicio = new Date();

        switch (periodo) {
          case "hoje":
            dataInicio.setHours(0, 0, 0, 0);
            break;
          case "semana":
            dataInicio.setDate(agora.getDate() - 7);
            break;
          case "mes":
            dataInicio.setDate(agora.getDate() - 30);
            break;
        }

        const ids = ops.map((o) => o.id);

        // Antes eram 3 consultas por operador em serie (3N round-trips). Agora sao 3 consultas
        // para todos os operadores, em paralelo, agrupadas por id no cliente.
        const [triagensRes, tarefasRes, gamificacaoRes] = await Promise.all([
          supabase
            .from("eventos_triagem")
            .select("id, operador_id, data_inicio, data_fim, resultado")
            .in("operador_id", ids)
            .gte("data_fim", dataInicio.toISOString())
            .not("data_fim", "is", null)
            .limit(500),
          supabase
            .from("tarefas")
            .select("id, operador_id")
            .in("operador_id", ids)
            .eq("status", "concluida")
            .gte("updated_at", dataInicio.toISOString())
            .limit(500),
          supabase
            .from("gamificacao_usuarios")
            .select("user_id, xp_total, nivel")
            .in("user_id", ids)
            .limit(500),
        ]);

        const triagensPorOperador = new Map<string, TriagemAgregada[]>();
        (triagensRes.data || []).forEach((t) => {
          if (!t.operador_id) return;
          const lista = triagensPorOperador.get(t.operador_id);
          if (lista) lista.push(t);
          else triagensPorOperador.set(t.operador_id, [t]);
        });

        const tarefasPorOperador = new Map<string, number>();
        (tarefasRes.data || []).forEach((t) => {
          if (!t.operador_id) return;
          tarefasPorOperador.set(t.operador_id, (tarefasPorOperador.get(t.operador_id) || 0) + 1);
        });

        // Sem .single(): quem nao tem linha em gamificacao_usuarios simplesmente nao entra no Map
        // e cai no XP zero / nivel 1 do calculo abaixo.
        const gamificacaoPorOperador = new Map(
          (gamificacaoRes.data || []).map((g) => [g.user_id, g])
        );

        const metricasCalculadas: MetricaOperador[] = ops.map((op) => {
          const triagens = triagensPorOperador.get(op.id) || [];
          const gamificacao = gamificacaoPorOperador.get(op.id);

          // Calcular métricas
          const triagensRealizadas = triagens.length;

          let tempoTotal = 0;
          let aprovados = 0;

          triagens.forEach((t) => {
            if (t.data_inicio && t.data_fim) {
              const inicio = new Date(t.data_inicio);
              const fim = new Date(t.data_fim);
              tempoTotal += (fim.getTime() - inicio.getTime()) / 60000; // em minutos
            }
            if (t.resultado === "aprovado") {
              aprovados++;
            }
          });

          const aprovacaoMedia =
            triagensRealizadas > 0 ? (aprovados / triagensRealizadas) * 100 : 0;

          return {
            operadorId: op.id,
            operadorNome: op.nome,
            triagensRealizadas,
            tempoMedioTriagem:
              triagensRealizadas > 0 ? Math.round(tempoTotal / triagensRealizadas) : 0,
            aprovacaoMedia: Math.round(aprovacaoMedia * 10) / 10,
            tarefasConcluidas: tarefasPorOperador.get(op.id) || 0,
            xpTotal: gamificacao?.xp_total || 0,
            nivel: gamificacao?.nivel || 1,
          };
        });

        // Ordenar por triagens realizadas (decrescente)
        metricasCalculadas.sort((a, b) => b.triagensRealizadas - a.triagensRealizadas);

        setMetricas(metricasCalculadas);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Erro ao calcular métricas";
        setError(message);
        if (import.meta.env.DEV) console.error("Erro ao calcular métricas:", err);
      } finally {
        setLoading(false);
      }
    },
    [fetchOperadores]
  );

  useEffect(() => {
    fetchMetricas("mes");
  }, [fetchMetricas]);

  const getMetricasDiarias = async (
    operadorId: string,
    dias: number = 30
  ): Promise<MetricaDiaria[]> => {
    try {
      const dataInicio = new Date();
      dataInicio.setDate(dataInicio.getDate() - dias);

      // Buscar triagens (eventos_triagem)
      const { data: triagens } = await supabase
        .from("eventos_triagem")
        .select("data_fim, data_inicio")
        .eq("operador_id", operadorId)
        .gte("data_fim", dataInicio.toISOString())
        .not("data_fim", "is", null);

      // Buscar tarefas
      const { data: tarefas } = await supabase
        .from("tarefas")
        .select("updated_at")
        .eq("operador_id", operadorId)
        .eq("status", "concluida")
        .gte("updated_at", dataInicio.toISOString());

      // Agrupar por dia
      const metricasPorDia: Record<string, MetricaDiaria> = {};

      // Inicializar todos os dias
      for (let i = 0; i < dias; i++) {
        const data = new Date();
        data.setDate(data.getDate() - i);
        const dataStr = data.toISOString().split("T")[0];
        metricasPorDia[dataStr] = {
          data: dataStr,
          triagens: 0,
          tarefas: 0,
          tempoMedio: 0,
        };
      }

      // Contar triagens e calcular tempo
      const temposPorDia: Record<string, number[]> = {};

      (triagens || []).forEach((t) => {
        if (!t.data_fim) return;
        const dataStr = t.data_fim.split("T")[0];
        if (metricasPorDia[dataStr]) {
          metricasPorDia[dataStr].triagens++;

          if (t.data_inicio) {
            const inicio = new Date(t.data_inicio);
            const fim = new Date(t.data_fim);
            const tempo = (fim.getTime() - inicio.getTime()) / 60000;

            if (!temposPorDia[dataStr]) temposPorDia[dataStr] = [];
            temposPorDia[dataStr].push(tempo);
          }
        }
      });

      // Calcular tempo médio
      Object.keys(temposPorDia).forEach((dataStr) => {
        const tempos = temposPorDia[dataStr];
        if (tempos.length > 0) {
          metricasPorDia[dataStr].tempoMedio = Math.round(
            tempos.reduce((a, b) => a + b, 0) / tempos.length
          );
        }
      });

      // Contar tarefas
      (tarefas || []).forEach((t) => {
        const dataStr = t.updated_at.split("T")[0];
        if (metricasPorDia[dataStr]) {
          metricasPorDia[dataStr].tarefas++;
        }
      });

      // Converter para array ordenado por data
      return Object.values(metricasPorDia).sort((a, b) => a.data.localeCompare(b.data));
    } catch (err) {
      if (import.meta.env.DEV) console.error("Erro ao buscar métricas diárias:", err);
      return [];
    }
  };

  const getRanking = useCallback(() => {
    return [...metricas].sort((a, b) => {
      // Ordenar por XP total, depois por triagens
      if (b.xpTotal !== a.xpTotal) return b.xpTotal - a.xpTotal;
      return b.triagensRealizadas - a.triagensRealizadas;
    });
  }, [metricas]);

  const getMetricasGerais = useCallback(() => {
    const totalTriagens = metricas.reduce((acc, m) => acc + m.triagensRealizadas, 0);
    const totalTarefas = metricas.reduce((acc, m) => acc + m.tarefasConcluidas, 0);
    const tempoMedioGeral =
      metricas.length > 0
        ? metricas.reduce((acc, m) => acc + m.tempoMedioTriagem, 0) / metricas.length
        : 0;
    const aprovacaoMediaGeral =
      metricas.length > 0
        ? metricas.reduce((acc, m) => acc + m.aprovacaoMedia, 0) / metricas.length
        : 0;

    return {
      totalOperadores: operadores.length,
      totalTriagens,
      totalTarefas,
      tempoMedioGeral: Math.round(tempoMedioGeral),
      aprovacaoMediaGeral: Math.round(aprovacaoMediaGeral * 10) / 10,
    };
  }, [metricas, operadores]);

  return {
    operadores,
    metricas,
    loading,
    error,
    refetch: fetchMetricas,
    getMetricasDiarias,
    getRanking,
    getMetricasGerais,
  };
}
