import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { toast } from "@/hooks/use-toast";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";

export interface QualityInspection {
  id: string;
  lote_id: string;
  inspecionado_por: string;
  resultado: "aprovado" | "rejeitado" | "condicional";
  pontuacao: number;
  observacoes?: string;
  fotos?: string[];
  created_at: string;
}

export function useQualityControl() {
  const queryClient = useQueryClient();

  const {
    data: inspections = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["quality-inspections"],
    queryFn: async () => {
      // Inspecao alem da 500a sumia do historico: o laudo existia mas nao podia ser consultado.
      const { linhas } = await buscarPaginado((de, ate) =>
        supabase
          .from("inspecoes_qualidade")
          .select(
            `
          *,
          lote:lotes(numero_lote, eh_teste, produto:produtos(nome))
        `
          )
          .order("created_at", { ascending: false })
          .order("id")
          .range(de, ate)
      );

      return linhas as any[];
    },
  });

  const submitInspection = useMutation({
    mutationFn: async (inspection: Omit<QualityInspection, "id" | "created_at">) => {
      const { error } = await supabase.from("inspecoes_qualidade").insert([inspection]);

      if (error) throw error;

      // Se rejeitado, atualiza o status do lote
      if (inspection.resultado === "rejeitado") {
        const resultado = await supabase
          .from("lotes")
          .update({ status: "divergencia" })
          .eq("id", inspection.lote_id)
          .select("id");
        // A inspeção já está gravada; se o lote não virar divergência, a quarentena não acontece
        // e a tela diria "salvo com sucesso". Falhar aqui é o comportamento correto.
        exigirLinhaAfetada(resultado, "marcar o lote como divergência");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quality-inspections"] });
      toast({
        title: "Inspeção registrada",
        description: "Os dados de qualidade foram salvos com sucesso.",
      });
    },
  });

  return { inspections, isLoading, isError, refetch, submitInspection };
}
