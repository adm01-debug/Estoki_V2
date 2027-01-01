import { supabase } from "@/integrations/supabase/client";
import { invokeFn } from "@/lib/edge/invoke";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import { buscarPaginado } from "@/lib/supabasePaginacao";

export type StatusPedido = "draft" | "pending" | "sent" | "received" | "cancelled";

export interface ItemPedido {
  sku?: string;
  quantity: number;
  unitPrice: number;
}

export interface Fornecedor {
  id: string;
  name: string;
  email: string | null;
  lead_time_days: number;
}

export interface DadosFornecedor {
  id?: string;
  name: string;
  email: string;
  lead_time_days: number;
}

export interface PedidoCompra {
  id: string;
  order_number: string;
  supplier_id: string | null;
  status: StatusPedido;
  items: ItemPedido[];
  total: number;
  expected_delivery: string | null;
  notes: string | null;
  created_at: string | null;
}

export interface NovoPedido {
  supplierId: string;
  items: ItemPedido[];
  expectedDelivery?: string;
  notes?: string;
}

const PROXIMOS: Record<StatusPedido, StatusPedido[]> = {
  draft: ["sent", "cancelled"],
  pending: ["sent", "cancelled"],
  sent: ["received", "cancelled"],
  received: [],
  cancelled: [],
};

/** Status para os quais o pedido pode ir a partir do atual. Recebido/cancelado são finais. */
export function proximosStatus(status: StatusPedido): StatusPedido[] {
  return PROXIMOS[status] ?? [];
}

export function totalDosItens(itens: ItemPedido[]): number {
  const total = itens.reduce((soma, i) => soma + i.quantity * i.unitPrice, 0);
  return Math.round(total * 100) / 100;
}

export async function listarFornecedores(): Promise<Fornecedor[]> {
  // Fornecedor fora do teto nao aparecia para escolher no pedido de compra.
  const { linhas } = await buscarPaginado((de, ate) =>
    supabase
      .from("suppliers")
      .select("id, name, email, lead_time_days")
      .is("arquivado_em", null)
      .order("name")
      .order("id")
      .range(de, ate)
  );
  return linhas.map((f) => ({
    id: f.id,
    name: f.name,
    email: f.email ?? null,
    lead_time_days: f.lead_time_days ?? 0,
  }));
}

export async function salvarFornecedor(dados: DadosFornecedor): Promise<void> {
  const linha = {
    name: dados.name.trim(),
    email: dados.email.trim() || null,
    lead_time_days: dados.lead_time_days,
  };
  if (dados.id) {
    // UPDATE barrado pela RLS voltava "sucesso" sem alterar nenhum fornecedor.
    const atualizado = await supabase
      .from("suppliers")
      .update({ ...linha, updated_at: new Date().toISOString() })
      .eq("id", dados.id)
      .select("id");
    exigirLinhaAfetada(atualizado, "salvar o fornecedor");
    return;
  }
  const { error } = await supabase.from("suppliers").insert(linha);
  if (error) throw error;
}

// E150: excluir virou arquivar. Apagar de vez levava junto o historico de compras do
// fornecedor; a coluna arquivado_em tira da lista sem perder o registro.
export async function excluirFornecedor(id: string): Promise<void> {
  const resultado = await supabase
    .from("suppliers")
    .update({ arquivado_em: new Date().toISOString() })
    .eq("id", id)
    .select("id");
  exigirLinhaAfetada(resultado, "arquivar o fornecedor");
}

export async function listarPedidos(): Promise<PedidoCompra[]> {
  // Pedido alem do teto nao aparecia: continuava aberto sem ninguem cobrar a entrega.
  const { linhas } = await buscarPaginado((de, ate) =>
    supabase
      .from("purchase_orders")
      .select(
        "id, order_number, supplier_id, status, items, total, expected_delivery, notes, created_at"
      )
      .order("created_at", { ascending: false })
      .order("id")
      .range(de, ate)
  );
  return linhas.map((p) => ({
    ...p,
    status: (p.status ?? "draft") as StatusPedido,
    items: (Array.isArray(p.items) ? p.items : []) as unknown as ItemPedido[],
  }));
}

/** Cria pelo backend (`create-purchase-order`): ele calcula o total e grava o tenant. */
export async function criarPedido(novo: NovoPedido): Promise<void> {
  await invokeFn("create-purchase-order", {
    supplierId: novo.supplierId,
    items: novo.items,
    expectedDelivery: novo.expectedDelivery || undefined,
    notes: novo.notes?.trim() || undefined,
  });
}

export async function atualizarStatusPedido(id: string, status: StatusPedido): Promise<void> {
  const resultado = await supabase
    .from("purchase_orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("id");
  exigirLinhaAfetada(resultado, "atualizar o status do pedido");
}
