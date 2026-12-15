import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useFilialAtual } from "@/contexts/TenantContext";
import { toast } from "sonner";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";

export interface PutawayTask {
  id: string;
  status: string;
  prioridade: string;
  produto_id: string;
  produto_nome?: string;
  posicao_origem_id?: string;
  posicao_origem_codigo?: string;
  posicao_destino_id: string;
  posicao_destino_codigo?: string;
  quantidade: number;
  quantidade_executada: number;
  zona: string;
  data_inicio?: string;
}

export function usePutaway() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const filialAtual = useFilialAtual();

  const { data: tasks = [], isLoading } = useQuery({
    // A filial entra na chave: sem isso a troca serve o cache da filial anterior.
    queryKey: ["putaway-tasks", filialAtual],
    queryFn: async () => {
      let consulta = supabase
        .from("tarefas")
        .select(
          `
          *,
          produto:produtos(nome),
          posicao_origem:posicoes_estoque!posicao_origem_id(codigo),
          posicao_destino:posicoes_estoque!posicao_destino_id(codigo)
        `
        )
        .eq("tipo", "armazenagem")
        .order("created_at", { ascending: false })
        .limit(500);
      // Sem filial resolvida a consulta segue sem filtro, como antes.
      if (filialAtual) consulta = consulta.eq("warehouse_id", filialAtual);
      const { data, error } = await consulta;

      if (error) throw error;
      return (data || []).map((t) => ({
        ...t,
        produto_nome: t.produto?.nome,
        posicao_origem_codigo: t.posicao_origem?.codigo,
        posicao_destino_codigo: t.posicao_destino?.codigo,
      })) as PutawayTask[];
    },
  });

  const updateTaskStatus = useMutation({
    mutationFn: async ({
      taskId,
      status,
      qty,
    }: {
      taskId: string;
      status: string;
      qty?: number;
    }) => {
      const updates: any = { status, updated_at: new Date().toISOString() };
      if (status === "em_andamento") {
        updates.data_inicio = new Date().toISOString();
        updates.operador_id = user?.id;
      }
      if (status === "concluida") {
        updates.data_conclusao = new Date().toISOString();
        updates.quantidade_executada = qty;
      }

      const resultado = await supabase
        .from("tarefas")
        .update(updates)
        .eq("id", taskId)
        .select("id");

      exigirLinhaAfetada(resultado, "atualizar a tarefa");

      // Se concluiu, atualizar estoque
      if (status === "concluida" && qty) {
        const task = tasks.find((t) => t.id === taskId);
        if (task && task.produto_id && task.posicao_destino_id) {
          // Soma no saldo do destino. Nao usar upsert: o DO UPDATE do PostgREST grava o payload
          // e sobrescreveria o saldo existente da posicao em vez de somar.
          const { data: estoqueDestino, error: destinoSelectErr } = await supabase
            .from("estoque_posicao")
            .select("id,quantidade")
            .eq("produto_id", task.produto_id)
            .eq("posicao_id", task.posicao_destino_id)
            .is("lote_id", null)
            .maybeSingle();
          if (destinoSelectErr) throw destinoSelectErr;

          if (estoqueDestino) {
            const resultadoDestino = await supabase
              .from("estoque_posicao")
              .update({ quantidade: estoqueDestino.quantidade + qty })
              .eq("id", estoqueDestino.id)
              .select("id");
            exigirLinhaAfetada(resultadoDestino, "somar o saldo na posição de destino");
          } else {
            const { error: destinoInsertErr } = await supabase.from("estoque_posicao").insert({
              produto_id: task.produto_id,
              posicao_id: task.posicao_destino_id,
              quantidade: qty,
              lote_id: null,
            });
            if (destinoInsertErr) throw destinoInsertErr;
          }

          // Remove do estoque origem, se houver
          if (task.posicao_origem_id) {
            const { data: estoqueOrigem, error: origemSelectErr } = await supabase
              .from("estoque_posicao")
              .select("id,quantidade")
              .eq("produto_id", task.produto_id)
              .eq("posicao_id", task.posicao_origem_id)
              .maybeSingle();
            if (origemSelectErr) throw origemSelectErr;
            if (estoqueOrigem) {
              const novaQtd = estoqueOrigem.quantidade - qty;
              if (novaQtd <= 0) {
                const resultadoOrigemDelete = await supabase
                  .from("estoque_posicao")
                  .delete()
                  .eq("id", estoqueOrigem.id)
                  .select("id");
                exigirLinhaAfetada(resultadoOrigemDelete, "zerar a posição de origem");
              } else {
                const resultadoOrigemUpdate = await supabase
                  .from("estoque_posicao")
                  .update({ quantidade: novaQtd })
                  .eq("id", estoqueOrigem.id)
                  .select("id");
                exigirLinhaAfetada(resultadoOrigemUpdate, "baixar o saldo da posição de origem");
              }
            }
          }

          // Trilha de auditoria
          const { error: eventoError } = await supabase.from("rastreamento_historico").insert([
            {
              produto_id: task.produto_id,
              posicao_id: task.posicao_destino_id,
              tipo_evento: "armazenamento",
              quantidade: qty,
              descricao: `Armazenamento via tarefa ${task.id}`,
              operador_id: user?.id ?? null,
            },
          ]);
          if (eventoError) throw eventoError;
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["putaway-tasks"] });
    },
  });

  return {
    tasks,
    isLoading,
    startTask: (taskId: string) => updateTaskStatus.mutate({ taskId, status: "em_andamento" }),
    finishTask: (taskId: string, qty: number) =>
      updateTaskStatus.mutate({ taskId, status: "concluida", qty }),
  };
}
