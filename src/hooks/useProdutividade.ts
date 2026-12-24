import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { useFilialAtual } from "@/contexts/TenantContext";
import { dataLocalISO } from "@/lib/dataLocal";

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

export interface PontoEvolucao {
  periodo: string;
  triagens: number;
  tarefas: number;
}

export function useProdutividade() {
  const filialAtual = useFilialAtual();
  const [operadores, setOperadores] = useState<Operador[]>([]);
  const [metricas, setMetricas] = useState<MetricaOperador[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Série diária real (triagens e tarefas por data). A tela somava o total do período e
  // dividia pelos rótulos, produzindo uma linha reta que não reflete produtividade diária.
  const [evolucao, setEvolucao] = useState<PontoEvolucao[]>([]);

  const fetchOperadores = useCallback(async () => {
    try {
      // Paginado, nao `.limit(500)`: `profiles` define a lista de operadores (e os `ids` das tres
      // agregacoes abaixo). Cortado em 500 sem ordem, operador existente simplesmente desaparece
      // da tela de produtividade.
      const profilesPg = await buscarPaginado((de, ate) =>
        supabase.from("profiles").select("id, nome, email").order("id").range(de, ate)
      );

      const rolesPg = await buscarPaginado((de, ate) =>
        supabase.from("user_roles").select("user_id, role").order("id").range(de, ate)
      );

      const rolesMap = new Map(rolesPg.linhas.map((r) => [r.user_id, r.role]));

      const ops = profilesPg.linhas.map((p) => ({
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

        const diasDoPeriodo = periodo === "hoje" ? 1 : periodo === "semana" ? 7 : 30;
        const ids = ops.map((o) => o.id);

        // Sem operador nao ha o que agregar: sair antes evita 3 round-trips com `.in(col, [])`.
        if (ids.length === 0) {
          setMetricas([]);
          setEvolucao([]);
          return;
        }

        // Antes eram 3 consultas por operador em serie (3N round-trips). Agora sao 3 consultas
        // para todos os operadores, em paralelo, agrupadas por id no cliente. Paginado e ordenado
        // em vez de `.limit(500)`: aqui o resultado e CONTAGEM e media por operador, e um corte
        // arbitrario em 500 linhas concentraria tudo no primeiro operador e zeraria os demais.
        const [triagensRes, tarefasRes, gamificacaoRes] = await Promise.all([
          buscarPaginado((de, ate) =>
            supabase
              .from("eventos_triagem")
              .select("id, operador_id, data_inicio, data_fim, resultado")
              .in("operador_id", ids)
              .gte("data_fim", dataInicio.toISOString())
              .not("data_fim", "is", null)
              .order("id")
              .range(de, ate)
          ),
          buscarPaginado((de, ate) => {
            // Produtividade e da filial atual; sem filial resolvida conta todas, como antes.
            const consulta = supabase
              .from("tarefas")
              .select("id, operador_id, updated_at")
              .in("operador_id", ids)
              .eq("status", "concluida")
              .gte("updated_at", dataInicio.toISOString());
            return (filialAtual ? consulta.eq("warehouse_id", filialAtual) : consulta)
              .order("id")
              .range(de, ate);
          }),
          buscarPaginado((de, ate) =>
            supabase
              .from("gamificacao_usuarios")
              .select("user_id, xp_total, nivel")
              .in("user_id", ids)
              .order("id")
              .range(de, ate)
          ),
        ]);

        const triagensPorOperador = new Map<string, TriagemAgregada[]>();
        triagensRes.linhas.forEach((t) => {
          if (!t.operador_id) return;
          const lista = triagensPorOperador.get(t.operador_id);
          if (lista) lista.push(t);
          else triagensPorOperador.set(t.operador_id, [t]);
        });

        const tarefasPorOperador = new Map<string, number>();
        tarefasRes.linhas.forEach((t) => {
          if (!t.operador_id) return;
          tarefasPorOperador.set(t.operador_id, (tarefasPorOperador.get(t.operador_id) || 0) + 1);
        });

        // Sem .single(): quem nao tem linha em gamificacao_usuarios simplesmente nao entra no Map
        // e cai no XP zero / nivel 1 do calculo abaixo. Quem tiver mais de uma linha fica com a
        // ultima na ordem de `id` — antes o `.single()` devolvia erro e zerava o XP desse usuario.
        const gamificacaoPorOperador = new Map(gamificacaoRes.linhas.map((g) => [g.user_id, g]));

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

        // Distribuição real por dia, direto das linhas já carregadas (sem consulta nova).
        const chaveDia = (iso: string) => iso.slice(0, 10);
        const triagensPorDia = new Map<string, number>();
        const tarefasPorDia = new Map<string, number>();
        triagensRes.linhas.forEach((t) => {
          if (!t.data_fim) return;
          const dia = chaveDia(t.data_fim);
          triagensPorDia.set(dia, (triagensPorDia.get(dia) || 0) + 1);
        });
        tarefasRes.linhas.forEach((t) => {
          const dia = chaveDia(t.updated_at);
          tarefasPorDia.set(dia, (tarefasPorDia.get(dia) || 0) + 1);
        });
        const serie: PontoEvolucao[] = [];
        for (let i = 0; i < diasDoPeriodo; i++) {
          const dia = new Date();
          dia.setDate(dia.getDate() - i);
          dia.setHours(0, 0, 0, 0);
          const chave = chaveDia(dia.toISOString());
          const ehHoje = i === 0;
          serie.push({
            periodo: ehHoje
              ? "Hoje"
              : dia.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
            triagens: triagensPorDia.get(chave) || 0,
            tarefas: tarefasPorDia.get(chave) || 0,
          });
        }
        setEvolucao(serie.reverse());
      } catch (err) {
        const message = err instanceof Error ? err.message : "Erro ao calcular métricas";
        setError(message);
        if (import.meta.env.DEV) console.error("Erro ao calcular métricas:", err);
      } finally {
        setLoading(false);
      }
    },
    [fetchOperadores, filialAtual]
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
<<<<<<< HEAD
      const { data: triagens } = await supabase
        .from("eventos_triagem")
        .select("data_fim, data_inicio")
        .eq("operador_id", operadorId)
        .gte("data_fim", dataInicio.toISOString())
        .not("data_fim", "is", null)
        .limit(500);
=======
      // F697: sem teto, o PostgREST cortava em 1000 linhas e a media diaria saia subestimada
      // em operador com volume alto. Paginado por `id` (ordem estavel).
      const { linhas: triagens } = await buscarPaginado<{
        id: string;
        data_fim: string;
        data_inicio: string;
      }>((de, ate) =>
        supabase
          .from("eventos_triagem")
          .select("id, data_fim, data_inicio")
          .eq("operador_id", operadorId)
          .gte("data_fim", dataInicio.toISOString())
          .not("data_fim", "is", null)
          .order("id")
          .range(de, ate)
      );
>>>>>>> 822369ed (fix(f697): paginar selects sem teto em roles, ranking e produtividade)

      // Buscar tarefas
      let consultaTarefas = supabase
        .from("tarefas")
        .select("updated_at")
        .eq("operador_id", operadorId)
        .eq("status", "concluida")
        .gte("updated_at", dataInicio.toISOString());
      // Sem filial resolvida segue sem filtro, como antes.
      if (filialAtual) consultaTarefas = consultaTarefas.eq("warehouse_id", filialAtual);
      const { data: tarefas } = await consultaTarefas;

      // Agrupar por dia
      const metricasPorDia: Record<string, MetricaDiaria> = {};

      // Inicializar todos os dias
      for (let i = 0; i < dias; i++) {
        const data = new Date();
        data.setDate(data.getDate() - i);
        const dataStr = dataLocalISO(data);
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
    evolucao,
    loading,
    error,
    refetch: fetchMetricas,
    getMetricasDiarias,
    getRanking,
    getMetricasGerais,
  };
}
