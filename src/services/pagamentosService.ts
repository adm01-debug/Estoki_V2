import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { logger } from "@/utils/logger";

export type Pagamento = Tables<"pagamentos">;

export const STATUS_PAGAMENTO = [
  "pendente",
  "processando",
  "pago",
  "expirado",
  "cancelado",
  "falhou",
] as const;
export const METODOS_PAGAMENTO = ["pix", "boleto", "cartao", "transferencia"] as const;
/** Origens que as edges de cobranca gravam hoje (payment-create/pix/boleto = edge, invoice-generate = fatura, nfe-process = nfe). */
export const ORIGENS_PAGAMENTO = ["edge", "fatura", "nfe"] as const;

export interface FiltrosPagamentos {
  status?: string;
  metodo?: string;
  origem?: string;
  /** Texto livre: procura no nome do pagador e na referencia externa. */
  busca?: string;
}

/** Teto da consulta: a tela avisa quando bate nele. */
export const LIMITE_PAGAMENTOS = 500;

/** PostgREST le virgula e parenteses como sintaxe de `or`; `%`, `*` e `\` sao curingas. */
export function limparBusca(texto: string): string {
  return texto
    .replace(/[%,()*\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const pagamentosService = {
  async listar(filtros: FiltrosPagamentos = {}): Promise<Pagamento[]> {
    let query = supabase.from("pagamentos").select("*")
    .limit(500);

    if (filtros.status) query = query.eq("status", filtros.status);
    if (filtros.metodo) query = query.eq("metodo", filtros.metodo);
    if (filtros.origem) query = query.eq("origem", filtros.origem);

    const termo = limparBusca(filtros.busca ?? "");
    if (termo) {
      query = query.or(`pagador_nome.ilike.%${termo}%,referencia_externa.ilike.%${termo}%`);
    }

    const { data, error } = await query
      .order("created_at", { ascending: false })
      .limit(LIMITE_PAGAMENTOS);

    if (error) {
      logger.error("Erro ao listar cobrancas", error);
      throw error;
    }
    return data ?? [];
  },
};
