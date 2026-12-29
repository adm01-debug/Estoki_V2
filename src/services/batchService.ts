import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";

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

/**
 * Um lancamento do livro de conferencia do lote. `movement_type` e texto livre no banco;
 * a UI traduz o que conhece e mostra o cru no resto.
 */
export interface LoteMovimento {
  id: string;
  tipo: string;
  quantidade: number | null;
  destino: string | null;
  criadoEm: string;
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
    // Lote fora das 500 primeiras linhas simplesmente nao existia na tela do produto.
    const { linhas } = await buscarPaginado<Lote>(
      (de, ate) =>
        supabase
          .from("lotes")
          .select("*")
          .eq("produto_id", productId)
          .order("data_validade", { ascending: true })
          .order("id")
          .range(de, ate) as never
    );
    return linhas.map(toBatch);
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

  async updateQuantity(id: string, delta: number): Promise<boolean> {
    // F401: leitura-modificacao-escrita em 3 round-trips perde baixa quando dois
    // operadores mexem no mesmo lote. `lotes.version` + gatilho `increment_version`
    // fazem a trava otimista: quem chegar com a versao velha nao altera nada.
    // Devolve true quando o ajuste foi gravado e a diferenca entrou em stock_movements.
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
        .select("id, produto_id, numero_lote");

      if (error) throw error;
      if (afetadas && afetadas.length > 0) {
        await batchService.registrarMovimento(afetadas[0], delta);
        return true;
      }
      // zero linhas = outra operacao gravou no meio; rele e reaplica
    }

    throw new Error("Conflito ao atualizar o lote: tente novamente");
  },

  /**
   * Registra a diferenca aplicada ao lote em `stock_movements`, com a origem
   * `lotes.ajuste/<id>` que `getTrilha` le. Falha aqui nao desfaz o ajuste ja
   * gravado: avisa no console e devolve false.
   */
  async registrarMovimento(
    lote: { id: string; produto_id: string; numero_lote: string },
    delta: number
  ): Promise<boolean> {
    if (delta === 0) return true;
    const { error } = await supabase.from("stock_movements").insert({
      type: delta > 0 ? "entrada" : "saida",
      product_id: lote.produto_id,
      quantity: Math.abs(delta),
      from_location: `lotes.ajuste/${lote.id}`,
      to_location: `lote ${lote.numero_lote}`,
    });
    if (error) {
      console.error("[batchService] falha ao registrar movimento do lote:", error.message);
      return false;
    }
    return true;
  },

  /**
   * Trilha do lote: o que ja esta gravado em `lot_movements` (escrito pela edge
   * `lot-tracking`, pelo numero do lote) MAIS as movimentacoes que o app registra
   * para aposentar o lote (`lotes.ajuste` em `stock_movements`, pelo id).
   */
  async getTrilha(numeroLote: string, loteId?: string): Promise<LoteMovimento[]> {
    const trilha: LoteMovimento[] = [];

    // A trilha do lote e o historico dele: cortar em 100 escondia a origem do saldo.
    const { linhas: externos } = await buscarPaginado<{
      id: string;
      movement_type: string;
      quantity: number | null;
      to_location: string | null;
      created_at: string | null;
    }>(
      (de, ate) =>
        supabase
          .from("lot_movements")
          .select("id, movement_type, quantity, to_location, created_at")
          .eq("lot_number", numeroLote)
          .order("created_at", { ascending: false })
          .order("id")
          .range(de, ate) as never
    );
    for (const m of externos) {
      trilha.push({
        id: m.id,
        tipo: m.movement_type,
        quantidade: m.quantity ?? null,
        destino: m.to_location ?? null,
        criadoEm: m.created_at ?? "",
      });
    }

    if (loteId) {
      const { linhas: proprios } = await buscarPaginado<{
        id: string;
        type: string;
        quantity: number | null;
        to_location: string | null;
        created_at: string | null;
      }>(
        (de, ate) =>
          supabase
            .from("stock_movements")
            .select("id, type, quantity, to_location, created_at")
            .eq("from_location", `lotes.ajuste/${loteId}`)
            .order("created_at", { ascending: false })
            .order("id")
            .range(de, ate) as never
      );
      for (const m of proprios) {
        trilha.push({
          id: m.id,
          tipo: m.type,
          quantidade: m.quantity ?? null,
          destino: m.to_location ?? null,
          criadoEm: m.created_at ?? "",
        });
      }
    }

    return trilha.sort((a, b) => (a.criadoEm < b.criadoEm ? 1 : -1));
  },
};
