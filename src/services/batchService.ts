import { supabase } from "@/integrations/supabase/client";

import { Database } from "@/integrations/supabase/types";

type Lote = Database["public"]["Tables"]["lotes"]["Row"];
type LoteInsert = Database["public"]["Tables"]["lotes"]["Insert"];
type LoteUpdate = Database["public"]["Tables"]["lotes"]["Update"];
type StatusRecebimento = Database["public"]["Enums"]["status_recebimento"];

/**
 * Status de negocio do lote. `esgotado` e derivado de `quantidade_atual = 0`
 * e nao existe no enum `status_recebimento` do Postgres (F398), entao nunca e
 * gravado na coluna `status`.
 */
export type BatchStatus = StatusRecebimento | "esgotado";

const TENTATIVAS_CONFLITO = 3;

export interface Batch {
  id: string;
  codigo: string;
  produto_id: string;
  data_fabricacao?: string;
  data_validade?: string;
  quantidade_inicial: number;
  quantidade_atual: number;
  status: BatchStatus;
}

/** Lote zerado = consumido, nao cancelado: `cancelado` no resto do sistema
 * significa recebimento abortado (F398). */
function statusPersistido(qtde: number): StatusRecebimento {
  return qtde > 0 ? "recebido" : "conferido";
}

function toBatch(item: Lote): Batch {
  const quantidade = item.quantidade_atual || 0;
  return {
    id: item.id,
    codigo: item.numero_lote || "",
    produto_id: item.produto_id,
    data_fabricacao: item.data_fabricacao || undefined,
    data_validade: item.data_validade || undefined,
    quantidade_inicial: item.quantidade_inicial || 0,
    quantidade_atual: quantidade,
    status: quantidade <= 0 ? "esgotado" : (item.status as BatchStatus),
  };
}

export const batchService = {
  async getByProduct(productId: string): Promise<Batch[]> {
    const { data, error } = await supabase
      .from("lotes")
      .select("*")
      .eq("produto_id", productId)
      .order("data_validade", { ascending: true })
      .limit(500);

    if (error) throw error;
    return ((data as Lote[]) || []).map(toBatch);
  },

  async createBatch(batch: Omit<Batch, "id" | "status">): Promise<Batch> {
    const { data, error } = await supabase
      .from("lotes")
      .insert({
        numero_lote: batch.codigo,
        produto_id: batch.produto_id,
        data_fabricacao: batch.data_fabricacao,
        data_validade: batch.data_validade,
        quantidade_inicial: batch.quantidade_inicial,
        quantidade_atual: batch.quantidade_atual,
        status: statusPersistido(batch.quantidade_atual),
      } as LoteInsert)
      .select()
      .single();

    if (error) throw error;
    return toBatch(data as Lote);
  },

  async updateQuantity(id: string, delta: number): Promise<void> {
    // F401: leitura-modificacao-escrita em 3 round-trips perde baixa quando dois
    // operadores mexem no mesmo lote. `lotes.version` + gatilho `increment_version`
    // fazem a trava otimista: quem chegar com a versao velha nao altera nada.
    for (let tentativa = 0; tentativa < TENTATIVAS_CONFLITO; tentativa++) {
      const { data: batchData, error: erroLeitura } = await supabase
        .from("lotes")
        .select("quantidade_atual, version, status")
        .eq("id", id)
        .single();

      if (erroLeitura) throw erroLeitura;
      if (!batchData) throw new Error("Batch not found");

      const newQty = (batchData.quantidade_atual || 0) + delta;
      if (newQty < 0) {
        throw new Error("Quantidade do lote nao pode ficar negativa");
      }

      const { data: afetadas, error } = await supabase
        .from("lotes")
        .update({ quantidade_atual: newQty, status: statusPersistido(newQty) } as LoteUpdate)
        .eq("id", id)
        .eq("version", batchData.version)
        .select("id");

      if (error) throw error;
      if (afetadas && afetadas.length > 0) return;
      // zero linhas = outra operacao gravou no meio; rele e reaplica
    }

    throw new Error("Conflito ao atualizar o lote: tente novamente");
  },
};
