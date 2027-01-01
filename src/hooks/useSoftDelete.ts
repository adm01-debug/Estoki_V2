import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";

interface SoftDeleteOptions {
  table: string;
  queryKey: string[];
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export function useSoftDelete(options: SoftDeleteOptions) {
  const { table, queryKey, onSuccess, onError } = options;
  const queryClient = useQueryClient();

  const softDeleteMutation = useMutation({
    mutationFn: async (id: string) => {
      // `.select("id")`: RLS que bloqueia nao da erro no PostgREST, so devolve 0 linhas. Sem esta
      // checagem a tela dizia "Registro removido!" sem ter removido nada (E415).
      const resultado = await (supabase.from(table as any) as any)
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", id)
        .select("id");

      exigirLinhaAfetada(resultado, "remover o registro");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      toast.success("Registro removido!");
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast.error(`Erro ao remover: ${error.message}`);
      onError?.(error);
    },
  });

  const restoreMutation = useMutation({
    mutationFn: async (id: string) => {
      const resultado = await (supabase.from(table as any) as any)
        .update({ deleted_at: null })
        .eq("id", id)
        .select("id");

      exigirLinhaAfetada(resultado, "restaurar o registro");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      toast.success("Registro restaurado!");
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast.error(`Erro ao restaurar: ${error.message}`);
      onError?.(error);
    },
  });

  return {
    softDelete: softDeleteMutation.mutate,
    restore: restoreMutation.mutate,
    isDeleting: softDeleteMutation.isPending,
    isRestoring: restoreMutation.isPending,
  };
}
