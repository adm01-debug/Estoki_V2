import { supabase } from "@/integrations/supabase/client";

export interface LoteDaNota {
  numero_lote: string;
  fornecedor: string | null;
  produto: string;
  sku: string;
  quantidade: number;
  situacao: string;
  /** Chegou sem nota e ainda espera o número: pode ser esta mesma mercadoria. */
  sem_nota?: boolean;
}

/** Função que o banco ainda não tem (PostgREST e Postgres): a tela segue como antes. */
const FUNCAO_AUSENTE = new Set(["PGRST202", "42883"]);

/** Lotes que a nota já tem na unidade, escrita de qualquer jeito. Vazio quando não há. */
export async function buscarLotesDaNota(nota: string, produtoId?: string): Promise<LoteDaNota[]> {
  if (!nota.trim()) return [];
  const { data, error } = await supabase.rpc(
    "lotes_da_nota" as never,
    { p_nota: nota, p_produto_id: produtoId ?? null } as never
  );
  if (error) {
    if (FUNCAO_AUSENTE.has(error.code)) return [];
    throw error;
  }
  return Array.isArray(data) ? (data as LoteDaNota[]) : [];
}
