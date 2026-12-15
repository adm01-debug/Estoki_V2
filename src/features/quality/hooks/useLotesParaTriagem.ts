// E-134: a triagem nascia sem lote (o service inseria apenas `operador_id`), entao o laudo
// ficava sem origem e a derivacao de volumes caia num fallback inventado. Aqui ficam os lotes
// que estao fisicamente na casa e podem entrar na triagem.
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** Lotes que ja chegaram: do recebimento ate a conferencia concluida. */
export const STATUS_LOTE_APTO_TRIAGEM = [
  "recebido",
  "em_conferencia",
  "conferido",
  "divergencia",
] as const;

export interface LoteParaTriagem {
  id: string;
  numero_lote: string;
  quantidade_atual: number;
  quantidade_pedida: number | null;
  status: string;
  produto?: { nome: string; sku: string } | null;
}

export function useLotesParaTriagem(habilitado = true) {
  return useQuery({
    queryKey: ["lotes-para-triagem"],
    enabled: habilitado,
    staleTime: 60_000,
    queryFn: async (): Promise<LoteParaTriagem[]> => {
      const { data, error } = await supabase
        .from("lotes")
        .select(
          "id, numero_lote, quantidade_atual, quantidade_pedida, status, produto:produtos(nome, sku)"
        )
        .in("status", [...STATUS_LOTE_APTO_TRIAGEM])
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return (data ?? []) as unknown as LoteParaTriagem[];
    },
  });
}
