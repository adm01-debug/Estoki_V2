import { supabase } from "@/integrations/supabase/client";

import { Database } from "@/integrations/supabase/types";

type Lote = Database["public"]["Tables"]["lotes"]["Row"];
type LoteInsert = Database["public"]["Tables"]["lotes"]["Insert"];
type LoteUpdate = Database["public"]["Tables"]["lotes"]["Update"];

export type BatchStatus =
  Database["public"]["Enums"]["status_recebimento"] | "ativo" | "vencido" | "esgotado";

const TENTATIVAS_CONFLITO = 3;

/** Lote zerado = consumido, nao cancelado: `cancelado` no resto do sistema
 * significa recebimento abortado (F398). */
function statusPersistido(qtde: number): Database["public"]["Enums"]["status_recebimento"] {
  return qtde > 0 ? "recebido" : "conferido";
}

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

export const batchService = {
  async getByProduct(productId: string): Promise<Batch[]> {
    const { data, error } = await supabase
      .from("lotes")
      .select("*")
      .eq("produto_id", productId)
      .order("data_validade", { ascending: true });

    if (error) throw error;
    const lotes = data as Lote[];
    return lotes.map((item) => ({
      id: item.id,
      codigo: item.numero_lote || "",
      produto_id: item.produto_id,
      data_fabricacao: item.data_fabricacao || undefined,
      data_validade: item.data_validade || undefined,
      quantidade_inicial: item.quantidade_inicial || 0,
      quantidade_atual: item.quantidade_atual || 0,
      status: item.status as BatchStatus,
    }));
  },

  async createBatch(batch: Omit<Batch, "id" | "status">): Promise<Batch> {
    const status = (
      batch.data_validade && new Date(batch.data_validade) < new Date() ? "vencido" : "recebido"
    ) as Database["public"]["Enums"]["status_recebimento"];
    const { data, error } = await supabase
      .from("lotes")
      .insert({
        numero_lote: batch.codigo,
        produto_id: batch.produto_id,
        data_fabricacao: batch.data_fabricacao,
        data_validade: batch.data_validade,
        quantidade_inicial: batch.quantidade_inicial,
        quantidade_atual: batch.quantidade_atual,
        status,
      } as LoteInsert)
      .select()
      .single();

    if (error) throw error;
    const item = data as Lote;
    return {
      id: item.id,
      codigo: item.numero_lote || "",
      produto_id: item.produto_id,
      data_fabricacao: item.data_fabricacao || undefined,
      data_validade: item.data_validade || undefined,
      quantidade_inicial: item.quantidade_inicial || 0,
      quantidade_atual: item.quantidade_atual || 0,
      status: item.status as BatchStatus,
    };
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
