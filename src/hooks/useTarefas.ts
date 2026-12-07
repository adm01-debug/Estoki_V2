import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useFilialAtual } from "@/contexts/TenantContext";

export const useTarefas = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const filialAtual = useFilialAtual();

  const {
    data: tarefas,
    isLoading,
    error,
    refetch,
  } = useQuery({
    // A filial entra na chave: sem isso o TanStack Query serve o cache da filial anterior.
    queryKey: ["tarefas", filialAtual],
    queryFn: async () => {
      let consulta = supabase
        .from("tarefas")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      // Sem filial resolvida (provider ainda carregando ou tenant sem armazem) a consulta segue
      // sem filtro, como antes — filtrar por `null` esconderia tudo.
      if (filialAtual) consulta = consulta.eq("warehouse_id", filialAtual);
      const { data, error } = await consulta;
      if (error) throw error;
      return data;
    },
  });

  const createTarefa = useMutation({
    mutationFn: async (nova: Record<string, unknown>) => {
      // Tarefa sem filial nasce invisivel para a propria lista: recusa em vez de gravar nulo.
      const warehouseId = (nova.warehouse_id as string | null | undefined) ?? filialAtual;
      if (!warehouseId) throw new Error("Nenhuma filial selecionada para a tarefa");
      const { data, error } = await supabase
        .from("tarefas")
        .insert({ ...nova, warehouse_id: warehouseId })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tarefas"] });
      toast({ title: "Sucesso", description: "Tarefa criada!" });
    },
  });

  const completarTarefa = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from("tarefas")
        .update({ status: "concluida" })
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tarefas"] });
      toast({ title: "Tarefa concluída!", description: "Parabéns!" });
    },
  });

  // Mover no kanban grava o novo status; `concluida` continua sendo o caminho do "Concluir".
  const atualizarStatus = useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string;
      status: "pendente" | "atribuida" | "em_andamento" | "concluida";
    }) => {
      const { data, error } = await supabase
        .from("tarefas")
        .update({ status })
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tarefas"] });
    },
  });

  return { tarefas, isLoading, error, refetch, createTarefa, completarTarefa, atualizarStatus };
};
