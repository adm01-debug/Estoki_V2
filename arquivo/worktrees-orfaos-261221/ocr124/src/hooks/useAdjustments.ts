import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import { eventosPlugin } from "@/plugins/host/eventos";

export interface Adjustment {
  id: string;
  produto_id: string;
  lote_id?: string | null;
  posicao_id?: string | null;
  quantidade_anterior: number;
  quantidade_nova: number;
  diferenca: number;
  motivo: string;
  observacoes?: string | null;
  status: "pendente" | "aprovado" | "rejeitado";
  operador_id: string;
  aprovado_por?: string | null;
  data_aprovacao?: string | null;
  created_at: string;
  produto?: { nome: string; sku: string };
  lote?: { numero_lote: string };
}

export function useAdjustments() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: adjustments = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["adjustments"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ajustes_estoque")
        .select(
          `
          *,
          produto:produtos(nome, sku),
          lote:lotes(numero_lote)
        `
        )
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as (Adjustment & {
        produto: { nome: string; sku: string } | null;
        lote: { numero_lote: string } | null;
      })[];
    },
  });

  const createAdjustment = useMutation({
    mutationFn: async (
      newAdj: Omit<Adjustment, "id" | "created_at" | "status" | "operador_id" | "diferenca">
    ) => {
      if (!user) throw new Error("Usuário não autenticado");
      // Sem `.select()`: o operador tem INSERT em ajustes_estoque mas nao tem SELECT
      // (a policy de leitura e de admin/supervisor). Pedir a linha de volta fazia o
      // insert ACEITO voltar vazio, `.single()` estourar e a tela mostrar erro falso.
      const { error } = await supabase
        .from("ajustes_estoque")
        .insert([{ ...newAdj, operador_id: user.id }]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adjustments"] });
      toast({
        title: "Ajuste solicitado",
        description: "O ajuste foi enviado para aprovação do supervisor.",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao solicitar ajuste",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "aprovado" | "rejeitado" }) => {
      if (!user) throw new Error("Usuário não autenticado");
      // `.eq("status", "pendente")` fecha a corrida: sem ele, dois aprovadores na
      // mesma tela aprovavam o mesmo ajuste duas vezes, e o segundo sobrescrevia
      // `aprovado_por`. E `.single()` com update barrado pela RLS lançava PGRST116
      // ("0 rows") com mensagem que nao diz nada ao operador; `exigirLinhaAfetada`
      // diz.
      const resultado = await supabase
        .from("ajustes_estoque")
        .update({
          status,
          aprovado_por: user.id,
          data_aprovacao: new Date().toISOString(),
        })
        .eq("id", id)
        .eq("status", "pendente")
        .select("id, produto_id, diferenca");
      exigirLinhaAfetada(resultado, `${status === "aprovado" ? "aprovar" : "rejeitar"} o ajuste`);
      return resultado.data?.[0] ?? null;
    },
    onSuccess: (ajuste, variables) => {
      if (variables.status === "aprovado" && ajuste) {
        eventosPlugin.estoqueAjustado(ajuste.produto_id, ajuste.diferenca ?? 0);
      }
      queryClient.invalidateQueries({ queryKey: ["adjustments"] });
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      toast({
        title: variables.status === "aprovado" ? "Ajuste aprovado" : "Ajuste rejeitado",
        description: `O ajuste foi ${variables.status} com sucesso.`,
      });
    },
    // Faltava onError: a mutation falhava e a tela nao dizia nada (compare com
    // createAdjustment, que ja tinha).
    onError: (erro) => {
      toast({
        title: "Não foi possível mudar o status do ajuste",
        description: erro instanceof Error ? erro.message : String(erro),
        variant: "destructive",
      });
    },
  });

  return { adjustments, isLoading, isError, refetch, createAdjustment, updateStatus };
}
