import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { useToast } from "@/hooks/use-toast";
import { useFilialAtual } from "@/contexts/TenantContext";
import { canTransition } from "@/lib/state-machines";
import type { Database, TablesInsert } from "@/integrations/supabase/types";

type StatusTarefa = Database["public"]["Enums"]["status_tarefa"];
type NovaTarefa = Omit<TablesInsert<"tarefas">, "warehouse_id"> & {
  warehouse_id?: TablesInsert<"tarefas">["warehouse_id"] | null;
};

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
      // Tarefa alem da 500a ficava fora da lista: continuava pendente sem aparecer para ninguem.
      const { linhas } = await buscarPaginado((de, ate) => {
        let consulta = supabase
          .from("tarefas")
          .select("*")
          .order("created_at", { ascending: false })
          .order("id")
          .range(de, ate);
        // Sem filial resolvida (provider ainda carregando ou tenant sem armazem) a consulta segue
        // sem filtro, como antes — filtrar por `null` esconderia tudo.
        if (filialAtual) consulta = consulta.eq("warehouse_id", filialAtual);
        return consulta;
      });
      return linhas;
    },
  });

  const createTarefa = useMutation({
    // Tipado por TablesInsert<"tarefas"> (etapa 157): com Record<string, unknown> um nome de
    // coluna errado passava no TypeScript e só quebrava em runtime no PostgREST.
    mutationFn: async (nova: NovaTarefa) => {
      // Tarefa sem filial nasce invisivel para a propria lista: recusa em vez de gravar nulo.
      const warehouseId = nova.warehouse_id ?? filialAtual;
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

  // Transicao invalida nao pode virar UPDATE silencioso: a maquina de estados e a mesma
  // que a tela usa para decidir quais botoes existem.
  const transicionar = async (
    id: string,
    destino: StatusTarefa,
    extra: Record<string, unknown>
  ) => {
    const emCache = tarefas?.find((t) => t.id === id)?.status;
    let atual = emCache;
    if (!atual) {
      const { data: linha, error: erroLeitura } = await supabase
        .from("tarefas")
        .select("status")
        .eq("id", id)
        .single();
      if (erroLeitura) throw erroLeitura;
      atual = linha.status;
    }
    if (!canTransition("tarefa", atual, destino)) {
      throw new Error(`Tarefa com status "${atual}" nao pode ir para "${destino}"`);
    }
    const { data, error } = await supabase
      .from("tarefas")
      .update({ status: destino, ...extra })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  };

  const iniciarTarefa = useMutation({
    mutationFn: (id: string) =>
      transicionar(id, "em_andamento", { data_inicio: new Date().toISOString() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tarefas"] });
    },
  });

  const completarTarefa = useMutation({
    mutationFn: (id: string) =>
      transicionar(id, "concluida", { data_conclusao: new Date().toISOString() }),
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

  return {
    tarefas,
    isLoading,
    error,
    refetch,
    createTarefa,
    iniciarTarefa,
    completarTarefa,
    atualizarStatus,
  };
};
