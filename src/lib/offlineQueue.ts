import { supabase } from "@/integrations/supabase/client";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import type { MovimentacaoInput } from "@/types/movimentacao";

/**
 * V064 — fila de operacoes feitas sem conexao.
 *
 * Fica em modulo (e nao no hook `useOfflineCache`) porque servicos que rodam
 * fora de componente React — como `movimentacaoService` — tambem precisam
 * enfileirar. O hook le e escreve a mesma chave `wms-pending-ops`.
 */

export const PENDING_OPS_KEY = "wms-pending-ops";
export const PENDING_OPS_EVENT = "wms-pending-ops-changed";

export interface PendingOp {
  id: number;
  createdAt: string;
  table: string;
  type: "insert" | "update" | "rpc";
  data: Record<string, any>;
}

type Listener = (total: number) => void;
const listeners = new Set<Listener>();

export function listarOpsPendentes(): PendingOp[] {
  try {
    const bruto = localStorage.getItem(PENDING_OPS_KEY);
    return bruto ? (JSON.parse(bruto) as PendingOp[]) : [];
  } catch {
    return [];
  }
}

function gravar(ops: PendingOp[]) {
  localStorage.setItem(PENDING_OPS_KEY, JSON.stringify(ops));
  listeners.forEach((l) => l(ops.length));
  window.dispatchEvent(new CustomEvent(PENDING_OPS_EVENT, { detail: ops.length }));
}

export function contarOpsPendentes(): number {
  return listarOpsPendentes().length;
}

/** Avisa quando a fila muda (a pagina de Modo Offline reflete na hora). */
export function assinarOpsPendentes(listener: Listener): () => void {
  listeners.add(listener);
  listener(contarOpsPendentes());
  return () => listeners.delete(listener);
}

export async function enfileirarOp(op: Omit<PendingOp, "id" | "createdAt">): Promise<number> {
  const ops = listarOpsPendentes();
  ops.push({ ...op, id: Date.now(), createdAt: new Date().toISOString() });
  gravar(ops);
  return ops.length;
}

async function executarOp(op: PendingOp): Promise<boolean> {
  if (op.table === "movimentacoes_offline") {
    // Reenvio de movimentacao: a RPC e refeita com os mesmos parametros.
    const { kind, input } = op.data as { kind: string; input: Record<string, any> };
    // A fila guarda o que a tela digitou (codigos de posicao): resolve e mapeia como no envio
    // online. Import dinamico porque o servico importa este modulo.
    const { resolverMovimentacao } = await import("@/services/movimentacaoService");
    const r = await resolverMovimentacao(input as MovimentacaoInput);
    const { error } =
      kind === "move_stock"
        ? await supabase.rpc(
            "move_stock" as never,
            {
              p_lote_id: input.lote_id,
              p_from_posicao_id: r.fromPosicaoId,
              p_to_posicao_id: r.toPosicaoId,
              p_quantidade: input.quantidade,
              p_operador_id: input.operador_id,
              p_tipo_evento: r.tipoEvento,
              p_descricao: input.descricao,
            } as never
          )
        : await supabase.rpc(
            "registrar_movimentacao_produto" as never,
            {
              p_produto_id: input.produto_id,
              p_quantidade: input.quantidade,
              p_tipo: r.tipoSemLote,
              p_descricao: input.descricao,
              p_posicao_destino: r.toPosicaoId,
              p_posicao_origem: r.fromPosicaoId,
            } as never
          );
    return !error;
  }

  // Regra de ouro do useOfflineCache: insert/update direto na tabela.
  // O PostgREST devolve falha em `error`, nao lanca excecao.
  if (op.type === "insert") {
    const { error } = await supabase.from(op.table as any).insert(op.data as any);
    return !error;
  }
  const resultado = await supabase
    .from(op.table as any)
    .update(op.data as any)
    .eq("id", op.data.id)
    .select("id");
  try {
    exigirLinhaAfetada(resultado, "sincronizar a operação offline");
    return true;
  } catch {
    return false;
  }
}

/** Reenvia a fila. Devolve quantas ficaram pendentes (falha de rede ou de negocio). */
export async function sincronizarOpsPendentes(): Promise<number> {
  const ops = listarOpsPendentes();
  if (ops.length === 0) return 0;

  const restantes: PendingOp[] = [];
  for (const op of ops) {
    try {
      if (!(await executarOp(op))) restantes.push(op);
    } catch {
      restantes.push(op);
    }
  }
  gravar(restantes);
  return restantes.length;
}
