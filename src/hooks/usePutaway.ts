import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { buscarPaginado } from "@/lib/supabasePaginacao";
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
  created_at?: string;
  /** Peças na origem. `undefined` enquanto o banco não informa: a tarefa segue como executável. */
  disponivel?: number;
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
      // Tarefa de armazenagem fora das 500 primeiras nao aparecia para o operador executar.
      const consultaPaginada = async () => {
        const { linhas } = await buscarPaginado<any>((de, ate) => {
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
            .eq("tipo", "armazenagem");
          // Sem filial resolvida a consulta segue sem filtro, como antes.
          if (filialAtual) consulta = consulta.eq("warehouse_id", filialAtual);
          return consulta
            .order("created_at", { ascending: false })
            .order("id")
            .range(de, ate) as never;
        });
        return linhas;
      };
      // 20270105210000: sem a funcao no banco a lista fica como era, sem separar.
      const [data, saldos] = await Promise.all([
        consultaPaginada(),
        supabase.rpc("armazenagem_saldo_na_origem" as never),
      ]);

      const naOrigem = new Map(
        ((saldos.data ?? []) as unknown as { tarefa_id: string; disponivel: number }[]).map((s) => [
          s.tarefa_id,
          s.disponivel,
        ])
      );
      return data.map((t) => ({
        ...t,
        produto_nome: t.produto?.nome,
        posicao_origem_codigo: t.posicao_origem?.codigo,
        posicao_destino_codigo: t.posicao_destino?.codigo,
        disponivel: naOrigem.get(t.id),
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
        // Uma unica RPC transacional: tarefa + saldo de destino + baixa de origem + trilha.
        const { error } = await supabase.rpc("concluir_tarefa_armazenagem", {
          p_tarefa_id: taskId,
          p_quantidade: qty,
        });
        if (error) throw error;
        return;
      }

      const resultado = await supabase
        .from("tarefas")
        .update(updates)
        .eq("id", taskId)
        .select("id");

      exigirLinhaAfetada(resultado, "atualizar a tarefa");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["putaway-tasks"] });
    },
    // O banco manda o motivo em `message` e o que fazer em `hint`; o aviso geral so mostra o motivo.
    onError: (erro: Error & { hint?: string | null }) => {
      toast.error("Não foi possível concluir a ação", {
        description: [erro.message, erro.hint].filter(Boolean).join(". "),
        duration: 15000,
      });
    },
  });

  const cancelar = useMutation({
    mutationFn: async ({ taskId, motivo }: { taskId: string; motivo: string }) => {
      const { error } = await supabase.rpc(
        "cancelar_tarefa_armazenagem" as never,
        { p_tarefa_id: taskId, p_motivo: motivo } as never
      );
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["putaway-tasks"] });
    },
  });

  return {
    tasks,
    isLoading,
    cancelarTarefa: cancelar.mutate,
    cancelando: cancelar.isPending,
    startTask: (taskId: string) => updateTaskStatus.mutate({ taskId, status: "em_andamento" }),
    isFinishing: updateTaskStatus.isPending,
    finishTask: (taskId: string, qty: number, aoConcluir?: () => void) =>
      updateTaskStatus.mutate({ taskId, status: "concluida", qty }, { onSuccess: aoConcluir }),
  };
}
