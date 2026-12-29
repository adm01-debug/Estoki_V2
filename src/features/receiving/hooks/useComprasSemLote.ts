import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface CompraSemLote {
  evento_id: string;
  numero: string | null;
  fornecedor: string | null;
  motivo: string | null;
  recebido_em: string;
}

/** Banco sem a 20270105230000: a tela segue sem o aviso, em vez de mostrar erro. */
const SEM_FUNCAO = new Set(["PGRST202", "42883"]);

/** Compras que o Supply enviou e que não viraram lote aqui. Só supervisor e administrador. */
export function useComprasSemLote(ligado: boolean) {
  return useQuery({
    queryKey: ["recebimentos", "compras-sem-lote"],
    enabled: ligado,
    staleTime: 60_000,
    queryFn: async (): Promise<CompraSemLote[]> => {
      const { data, error } = await supabase.rpc("compras_sem_lote" as never);
      if (error) {
        if (SEM_FUNCAO.has(error.code)) return [];
        throw error;
      }
      return (data ?? []) as unknown as CompraSemLote[];
    },
  });
}
